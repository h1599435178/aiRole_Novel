import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { User } from '@supabase/supabase-js';
import { ArrowLeft, Save, Lock, User as UserIcon, Cpu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // AI Settings
  const [aiProvider, setAiProvider] = useState<'openai' | 'anthropic'>('openai');
  const [openaiKey, setOpenaiKey] = useState('');
  const [anthropicKey, setAnthropicKey] = useState('');
  const [openaiModel, setOpenaiModel] = useState('gpt-3.5-turbo');
  const [anthropicModel, setAnthropicModel] = useState('claude-3-opus-20240229');
  const [openaiBaseUrl, setOpenaiBaseUrl] = useState('https://api.openai.com');
  const [openaiApiPath, setOpenaiApiPath] = useState('v1/chat/completions');
  const [anthropicBaseUrl, setAnthropicBaseUrl] = useState('https://api.anthropic.com');
  const [anthropicApiPath, setAnthropicApiPath] = useState('v1/messages');
  
  type ModelConfig = {
    id: string;
    name: string;
    provider: 'openai' | 'anthropic' | 'custom';
    apiKey: string;
    apiBase: string;
    model: string;
  };
  const [models, setModels] = useState<ModelConfig[]>([]);
  const [activeModelId, setActiveModelId] = useState<string | null>(null);
  const [isAddingModel, setIsAddingModel] = useState(false);
  const [newModel, setNewModel] = useState<ModelConfig>({
    id: '',
    name: '',
    provider: 'openai',
    apiKey: '',
    apiBase: 'https://api.openai.com/v1',
    model: 'gpt-3.5-turbo',
  });

  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUser();
    loadAISettings();
    loadModels();
  }, []);

  const fetchUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    if (user && user.email) {
      setEmail(user.email);
    }
    setLoading(false);
  };

  const loadAISettings = () => {
    const settings = localStorage.getItem('ai_settings');
    if (settings) {
      const parsed = JSON.parse(settings);
      setAiProvider(parsed.provider || 'openai');
      setOpenaiKey(parsed.openaiKey || '');
      setAnthropicKey(parsed.anthropicKey || '');
      setOpenaiModel(parsed.openaiModel || 'gpt-3.5-turbo');
      setAnthropicModel(parsed.anthropicModel || 'claude-3-opus-20240229');
      setOpenaiBaseUrl(parsed.openaiBaseUrl || 'https://api.openai.com');
      setOpenaiApiPath(parsed.openaiApiPath || 'v1/chat/completions');
      setAnthropicBaseUrl(parsed.anthropicBaseUrl || 'https://api.anthropic.com');
      setAnthropicApiPath(parsed.anthropicApiPath || 'v1/messages');
    }
  };
  
  const loadModels = () => {
    const list = localStorage.getItem('ai_models');
    const active = localStorage.getItem('ai_active_model');
    if (list) {
      try {
        const parsed = JSON.parse(list);
        setModels(Array.isArray(parsed) ? parsed : []);
      } catch {
        setModels([]);
      }
    }
    if (active) setActiveModelId(active);
  };

  const saveAISettings = (e: React.FormEvent) => {
    e.preventDefault();
    const settings = {
      provider: aiProvider,
      openaiKey,
      anthropicKey,
      openaiModel,
      anthropicModel,
      openaiBaseUrl,
      openaiApiPath,
      anthropicBaseUrl,
      anthropicApiPath
    };
    localStorage.setItem('ai_settings', JSON.stringify(settings));
    setMessage({ type: 'success', text: 'AI settings saved successfully' });
    
    // Clear message after 3 seconds
    setTimeout(() => setMessage(null), 3000);
  };
  
  const saveModelsList = (next: ModelConfig[]) => {
    setModels(next);
    localStorage.setItem('ai_models', JSON.stringify(next));
  };
  
  const handleAddModel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModel.name || !newModel.apiKey) return;
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const modelToAdd = { ...newModel, id };
    const next = [modelToAdd, ...models];
    saveModelsList(next);
    setIsAddingModel(false);
    setNewModel({
      id: '',
      name: '',
      provider: 'openai',
      apiKey: '',
      apiBase: 'https://api.openai.com/v1',
      model: 'gpt-3.5-turbo',
    });
    setMessage({ type: 'success', text: 'Model added' });
    setTimeout(() => setMessage(null), 2000);
  };
  
  const handleDeleteModel = (id: string) => {
    const next = models.filter(m => m.id !== id);
    saveModelsList(next);
    if (activeModelId === id) {
      setActiveModelId(null);
      localStorage.removeItem('ai_active_model');
    }
  };
  
  const handleSetActive = (id: string) => {
    setActiveModelId(id);
    localStorage.setItem('ai_active_model', id);
    setMessage({ type: 'success', text: 'Active model updated' });
    setTimeout(() => setMessage(null), 2000);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    if (password.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
      return;
    }

    setUpdating(true);
    setMessage(null);

    try {
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) throw error;
      setMessage({ type: 'success', text: 'Password updated successfully' });
      setPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Failed to update password' });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8 flex items-center gap-4">
        <button
          onClick={() => navigate('/')}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Account Settings</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <UserIcon size={20} />
            Profile Information
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-gray-500">Email cannot be changed directly.</p>
            </div>
          </div>
        </div>

        

        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <Cpu size={20} />
            Model Manager
          </h2>
          <div className="mb-4 flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Active: {activeModelId ? models.find(m => m.id === activeModelId)?.name || 'Unknown' : 'None'}
            </div>
            <button
              onClick={() => setIsAddingModel(!isAddingModel)}
              className="px-3 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              {isAddingModel ? 'Cancel' : 'Add Model'}
            </button>
          </div>
          
          {isAddingModel && (
            <form onSubmit={handleAddModel} className="space-y-3 bg-gray-50 p-4 rounded-md border border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={newModel.name}
                    onChange={(e) => setNewModel({ ...newModel, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="My OpenAI GPT-4"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Provider</label>
                  <select
                    value={newModel.provider}
                    onChange={(e) => {
                      const provider = e.target.value as 'openai' | 'anthropic' | 'custom';
                      setNewModel({
                        ...newModel,
                        provider,
                        apiBase: provider === 'openai' ? 'https://api.openai.com/v1' : provider === 'anthropic' ? 'https://api.anthropic.com/v1' : '',
                        model: provider === 'openai' ? 'gpt-3.5-turbo' : provider === 'anthropic' ? 'claude-3-opus-20240229' : ''
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">API Base</label>
                  <input
                    type="text"
                    value={newModel.apiBase}
                    onChange={(e) => setNewModel({ ...newModel, apiBase: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Model ID</label>
                  <input
                    type="text"
                    value={newModel.model}
                    onChange={(e) => setNewModel({ ...newModel, model: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                  <input
                    type="password"
                    value={newModel.apiKey}
                    onChange={(e) => setNewModel({ ...newModel, apiKey: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="sk-..."
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Save Model
                </button>
              </div>
            </form>
          )}
          
          <div className="mt-4 grid grid-cols-1 gap-3">
            {models.map(m => (
              <div key={m.id} className="border border-gray-200 rounded-md p-3 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-gray-800">{m.name}</div>
                  <div className="text-xs text-gray-500">{m.provider} • {m.model}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleSetActive(m.id)}
                    className={`px-3 py-1 rounded-md text-sm ${activeModelId === m.id ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  >
                    {activeModelId === m.id ? 'Active' : 'Set Active'}
                  </button>
                  <button
                    onClick={() => handleDeleteModel(m.id)}
                    className="px-3 py-1 rounded-md text-sm bg-red-100 text-red-700 hover:bg-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {models.length === 0 && (
              <div className="text-sm text-gray-500">No models added.</div>
            )}
          </div>
        </div>

        <div className="p-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <Lock size={20} />
            Change Password
          </h2>
          
          {message && (
            <div className={`mb-4 p-3 rounded ${
              message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter new password"
                minLength={6}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Confirm new password"
                minLength={6}
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={updating || !password}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Save size={18} />
                {updating ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
