import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Novel, Chapter } from '../types';
import { EditorLayout } from '../components/EditorLayout';
import { ChapterList } from '../components/ChapterList';
import { AIPanel } from '../components/AIPanel';
import { SourcesManager } from '../components/SourcesManager';
import axios from 'axios';
import { MessageSquare } from 'lucide-react';

export default function NovelWorkspace() {
  const { id } = useParams<{ id: string }>();
  const [novel, setNovel] = useState<Novel | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'ai'>('ai');

  useEffect(() => {
    if (id) {
      fetchNovelDetails();
      fetchChapters();
    }
  }, [id]);

  useEffect(() => {
    if (activeChapterId) {
      const chapter = chapters.find((c) => c.id === activeChapterId);
      if (chapter) {
        setContent(chapter.content || '');
        setTitle(chapter.title || '');
      }
    }
  }, [activeChapterId, chapters]);

  const fetchNovelDetails = async () => {
    if (!id) return;
    const { data, error } = await supabase.from('novels').select('*').eq('id', id).single();
    if (!error) setNovel(data);
  };

  const fetchChapters = async () => {
    if (!id) return;
    const { data, error } = await supabase
      .from('chapters')
      .select('*')
      .eq('novel_id', id)
      .order('order_index', { ascending: true });
    
    if (!error && data) {
      setChapters(data);
      if (data.length > 0 && !activeChapterId) {
        setActiveChapterId(data[0].id);
      }
    }
  };
  
  const getAIConfig = () => {
    const modelsListRaw = localStorage.getItem('ai_models');
    const activeId = localStorage.getItem('ai_active_model');
    let aiConfig: any = {};
    if (modelsListRaw && activeId) {
      try {
        const list = JSON.parse(modelsListRaw) as any[];
        const active = list.find((m: any) => m.id === activeId);
        if (active) {
          aiConfig = {
            provider: active.provider,
            apiKey: active.apiKey,
            apiBase: active.apiBase ?? (active.baseUrl ? `${active.baseUrl.replace(/\/$/,'')}${active.apiPath ? `/${active.apiPath.replace(/^\/?/,'')}` : ''}` : undefined),
            model: active.model,
          };
        }
      } catch {}
    }
    return aiConfig;
  };
  
  const syncKnowledge = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || !id) return;
    const aiConfig = getAIConfig();
    // Chapters
    for (const ch of chapters) {
      const text = `${ch.title || ''}\n${ch.content || ''}`.trim();
      if (!text) continue;
      const embResp = await axios.post('/api/embeddings/create', { text, config: aiConfig });
      const embedding = embResp.data.embedding;
      await supabase.from('knowledge').upsert({
        user_id: user.id,
        novel_id: id,
        kind: 'chapter',
        title: ch.title || 'Untitled Chapter',
        content: ch.content || '',
        embedding,
      });
    }
    // Sources
    const { data: sources } = await supabase
      .from('settings')
      .select('*')
      .eq('novel_id', id)
      .eq('category', 'source');
    if (sources && sources.length) {
      for (const s of sources) {
        const text = `${s.title || ''}\n${s.content || ''}`.trim();
        if (!text) continue;
        const embResp = await axios.post('/api/embeddings/create', { text, config: aiConfig });
        const embedding = embResp.data.embedding;
        await supabase.from('knowledge').upsert({
          user_id: user.id,
          novel_id: id,
          kind: 'source',
          title: s.title || 'Untitled Source',
          content: s.content || '',
          embedding,
        });
      }
    }
  };

  const handleCreateChapter = async () => {
    if (!id || !novel) return;
    const newChapter = {
      novel_id: id,
      title: 'New Chapter',
      content: '',
      order_index: chapters.length,
    };

    const { data, error } = await supabase.from('chapters').insert([newChapter]).select().single();
    if (!error && data) {
      setChapters([...chapters, data]);
      setActiveChapterId(data.id);
    }
  };

  const handleSave = useCallback(async () => {
    if (!activeChapterId) return;
    setSaving(true);
    try {
        const { error } = await supabase
        .from('chapters')
        .update({ content, title, updated_at: new Date().toISOString() })
        .eq('id', activeChapterId);
        
        if (!error) {
            setChapters((prev) => 
                prev.map((c) => (c.id === activeChapterId ? { ...c, content, title } : c))
            );
        }
    } catch(e) {
        console.error("Save failed", e)
    } finally {
        setSaving(false);
    }
  }, [activeChapterId, content, title]);

  // Auto-save effect
  useEffect(() => {
    const timeout = setTimeout(() => {
        if(activeChapterId) handleSave();
    }, 2000);
    return () => clearTimeout(timeout);
  }, [content, title, activeChapterId]);

  const handleAIGenerate = async (prompt: string) => {
      const aiConfig = getAIConfig();
      const { data: { user } } = await supabase.auth.getUser();
      let ragContext = '';
      if (user && id) {
        // query embedding
        const queryText = `${prompt}\n\n${content}`;
        const embResp = await axios.post('/api/embeddings/create', { text: queryText, config: aiConfig });
        const queryEmbedding = embResp.data.embedding;
        // top-k match
        const { data: matches } = await supabase.rpc('match_knowledge', {
          novel: id,
          uid: user.id,
          query_embedding: queryEmbedding,
          match_count: 5
        });
        if (matches && matches.length) {
          ragContext = matches.map((m: any) => `[#${m.kind}] ${m.title}\n${m.content}`).join('\n\n');
        }
      }
      

      try {
        const response = await axios.post('/api/ai/generate', {
            context: `Novel Title: ${novel?.title}\nChapter Content: ${content}\n\nRelevant Context:\n${ragContext}`,
            context: `Novel Title: ${novel?.title}\nChapter Content: ${content}`,
            config: aiConfig // Pass user config to backend
        });
        
        // Assuming the backend returns the generated text directly or in a specific format
        const generatedText = response.data.answer || response.data.data?.answer || response.data.text || "No response"; 

      } catch (error) {
          console.error("AI Generation failed", error);
          throw error;
      }
  };

  if (!novel) return <div>Loading...</div>;

  return (
    <EditorLayout
      sidebar={
        <ChapterList
          chapters={chapters}
          activeChapterId={activeChapterId}
          onSelectChapter={setActiveChapterId}
          onCreateChapter={handleCreateChapter}
          novelId={id as string}
        />
      }
      editor={
        <div className="h-full flex flex-col">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-3xl font-bold mb-6 border-none focus:outline-none w-full"
            placeholder="Chapter Title"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="flex-1 w-full resize-none border-none focus:outline-none text-lg leading-relaxed text-gray-800"
            placeholder="Start writing..."
          />
          <div className="text-xs text-gray-400 mt-2 text-right">
              {saving ? 'Saving...' : 'Saved'}
          </div>
        </div>
      }
      aiPanel={
        <div className="flex flex-col h-full">
            <div className="flex border-b border-gray-200">
                <button
                    className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 text-blue-600 border-b-2 border-blue-600`}
                >
                    <MessageSquare size={16} />
                    AI Chat
                </button>
            </div>
            <div className="flex-1 overflow-hidden">
                {
                    <AIPanel onGenerate={handleAIGenerate} onGenerateStream={async (prompt, onDelta) => {
                      const aiConfig = getAIConfig();
                      const { data: { user } } = await supabase.auth.getUser();
                      let ragContext = '';
                      if (user && id) {
                        const queryText = `${prompt}\n\n${content}`;
                        const embResp = await fetch('/api/embeddings/create', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ text: queryText, config: aiConfig })
                        });
                        const embJson = await embResp.json();
                        const queryEmbedding = embJson.embedding;
                        const { data: matches } = await supabase.rpc('match_knowledge', {
                          novel: id,
                          uid: user.id,
                          query_embedding: queryEmbedding,
                          match_count: 5
                        });
                        if (matches && matches.length) {
                          ragContext = matches.map((m: any) => `[#${m.kind}] ${m.title}\n${m.content}`).join('\n\n');
                        }
                      }
                      const resp = await fetch('/api/ai/generate/stream', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          prompt,
                          context: `Novel Title: ${novel?.title}\nChapter Content: ${content}\n\nRelevant Context:\n${ragContext}`,
                          config: aiConfig
                        })
                      });
                      const reader = resp.body?.getReader();
                      if (!reader) return;
                      const decoder = new TextDecoder();
                      while (true) {
                        const { done, value } = await reader.read();
                        if (done) break;
                        const chunk = decoder.decode(value);
                        onDelta(chunk);
                      }
                    }} onApplyDelta={(chunk, mode) => {
                      if (mode === 'append') {
                        setContent((prev) => prev + chunk);
                      }
                    }} onApplyFinal={(text, mode) => {
                      if (mode === 'replace') {
                        setContent(text);
                      } else if (mode === 'append') {
                        setContent((prev) => prev + text);
                      }
                    }} />
                }
            </div>
        </div>
      }
    />
  );
}
