import React, { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';

interface AIPanelProps {
  onGenerate: (prompt: string) => Promise<string>;
  onGenerateStream?: (prompt: string, onDelta: (chunk: string) => void) => Promise<void>;
  onApplyDelta?: (chunk: string, mode: 'replace' | 'append') => void;
  onApplyFinal?: (text: string, mode: 'replace' | 'append') => void;
}

export const AIPanel: React.FC<AIPanelProps> = ({ onGenerate, onGenerateStream, onApplyDelta, onApplyFinal }) => {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [applyMode, setApplyMode] = useState<'none' | 'replace' | 'append'>('none');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    const userMessage = prompt;
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setPrompt('');
    setLoading(true);

    try {
      if (onGenerateStream) {
        setMessages((prev) => [...prev, { role: 'ai', content: '' }]);
        const idx = messages.length + 1;
        let acc = '';
        await onGenerateStream(userMessage, (chunk) => {
          setMessages((prev) => {
            const next = [...prev];
            next[idx] = { role: 'ai', content: (next[idx]?.content || '') + chunk };
            return next;
          });
          acc += chunk;
          if (applyMode === 'append' && onApplyDelta) {
            onApplyDelta(chunk, 'append');
          }
        });
        if (applyMode === 'replace' && onApplyFinal) {
          onApplyFinal(acc, 'replace');
        }
      } else {
        const response = await onGenerate(userMessage);
        setMessages((prev) => [...prev, { role: 'ai', content: response }]);
        if (applyMode === 'replace' && onApplyFinal) {
          onApplyFinal(response, 'replace');
        } else if (applyMode === 'append' && onApplyDelta) {
          onApplyDelta(response, 'append');
        }
      }
    } catch (error) {
      setMessages((prev) => [...prev, { role: 'ai', content: 'Sorry, I encountered an error.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center space-x-2">
        <Sparkles className="text-purple-600" size={20} />
        <h2 className="font-semibold text-gray-700">AI Assistant</h2>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-gray-500">Apply</span>
          <select
            value={applyMode}
            onChange={(e) => setApplyMode(e.target.value as 'none' | 'replace' | 'append')}
            className="text-xs border border-gray-300 rounded px-2 py-1 bg-white"
          >
            <option value="none">None</option>
            <option value="replace">Replace</option>
            <option value="append">Append</option>
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-lg text-sm ${
              msg.role === 'user'
                ? 'bg-blue-50 text-blue-900 ml-8'
                : 'bg-gray-100 text-gray-800 mr-8'
            }`}
          >
            {msg.content}
          </div>
        ))}
        {loading && (
            <div className="flex justify-center p-2">
                <div className="animate-pulse text-gray-400 text-sm">Thinking...</div>
            </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200">
        <div className="relative">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask AI to write..."
            className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-purple-600 disabled:text-gray-300 hover:text-purple-800"
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
};
