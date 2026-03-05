import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Novel } from '../types/index'; // Corrected import path
import { NovelCard } from '../components/NovelCard';
import { CreateNovelModal } from '../components/CreateNovelModal';
import { Plus, LogOut, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const [novels, setNovels] = useState<Novel[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNovels();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const fetchNovels = async () => {
    try {
      const { data, error } = await supabase
        .from('novels')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNovels(data || []);
    } catch (error) {
      console.error('Error fetching novels:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNovel = async (title: string, description: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('novels')
        .insert([
          {
            title,
            description,
            user_id: user.id,
          },
        ])
        .select()
        .single();

      if (error) throw error;
      setNovels([data, ...novels]);
    } catch (error) {
      console.error('Error creating novel:', error);
      throw error;
    }
  };

  const handleDeleteNovel = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this novel?')) return;

    try {
      const { error } = await supabase.from('novels').delete().eq('id', id);
      if (error) throw error;
      setNovels(novels.filter((novel) => novel.id !== id));
    } catch (error) {
      console.error('Error deleting novel:', error);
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
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Novels</h1>
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/settings')}
            className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 transition-colors"
          >
            <Settings size={20} />
            <span>Settings</span>
          </button>
          <button
            onClick={handleSignOut}
            className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 transition-colors"
          >
            <LogOut size={20} />
            <span>Sign Out</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            <span>New Novel</span>
          </button>
        </div>
      </div>

      {novels.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <p className="text-gray-500 text-lg mb-4">No novels found. Start writing your first masterpiece!</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="text-blue-600 font-medium hover:text-blue-800"
          >
            Create a new novel
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {novels.map((novel) => (
            <NovelCard
              key={novel.id}
              novel={novel}
              onDelete={handleDeleteNovel}
            />
          ))}
        </div>
      )}

      <CreateNovelModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateNovel}
      />
    </div>
  );
}
