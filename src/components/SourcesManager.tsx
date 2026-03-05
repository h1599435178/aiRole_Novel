import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Trash2, Database } from 'lucide-react';
 
interface SourceItem {
  id: string;
  title: string;
  content: string | null;
  created_at?: string;
}
 
interface SourcesManagerProps {
  novelId: string;
}
 
export const SourcesManager: React.FC<SourcesManagerProps> = ({ novelId }) => {
  const [sources, setSources] = useState<SourceItem[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newSource, setNewSource] = useState({ title: '', content: '' });
 
  useEffect(() => {
    fetchSources();
  }, [novelId]);
 
  const fetchSources = async () => {
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .eq('novel_id', novelId)
      .eq('category', 'source')
      .order('created_at', { ascending: false });
 
    if (!error && data) {
      setSources(data as any);
    }
  };
 
  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSource.title) return;
 
    const { data, error } = await supabase
      .from('settings')
      .insert([{ novel_id: novelId, category: 'source', title: newSource.title, content: newSource.content }])
      .select()
      .single();
 
    if (!error && data) {
      setSources([data, ...sources]);
      setNewSource({ title: '', content: '' });
      setIsAdding(false);
    }
  };
 
  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('settings').delete().eq('id', id);
    if (!error) {
      setSources(sources.filter((s) => s.id !== id));
    }
  };
 
  return (
    <div className="flex-1 flex flex-col h-full bg-white">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
        <h2 className="font-semibold text-gray-700 flex items-center gap-2">
            <Database size={18} />
            Sources
        </h2>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="p-1 hover:bg-gray-200 rounded-full transition-colors text-blue-600"
          title="Add Source"
        >
          <Plus size={20} />
        </button>
      </div>
 
      {isAdding && (
        <form onSubmit={handleAddSource} className="p-4 border-b border-gray-200 bg-blue-50">
          <input
            type="text"
            placeholder="Title"
            className="w-full mb-2 px-2 py-1 border rounded text-sm"
            value={newSource.title}
            onChange={(e) => setNewSource({ ...newSource, title: e.target.value })}
            required
          />
          <textarea
            placeholder="Content / URL / Notes"
            className="w-full mb-2 px-2 py-1 border rounded text-sm h-20 resize-none"
            value={newSource.content}
            onChange={(e) => setNewSource({ ...newSource, content: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-2 py-1 text-xs text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        </form>
      )}
 
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {sources.map((s) => (
          <div key={s.id} className="border border-gray-200 rounded-md p-3 relative group hover:shadow-sm transition-shadow">
            <button
                onClick={() => handleDelete(s.id)}
                className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
            >
                <Trash2 size={14} />
            </button>
            <h3 className="font-semibold text-sm text-gray-800">{s.title}</h3>
            <p className="text-xs text-gray-600 mt-1 line-clamp-3">{s.content}</p>
          </div>
        ))}
        {sources.length === 0 && !isAdding && (
            <div className="text-center text-gray-400 text-sm mt-4">
                No sources added yet.
            </div>
        )}
      </div>
    </div>
  );
};
