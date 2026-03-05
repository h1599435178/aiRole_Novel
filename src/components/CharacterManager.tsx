import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Character } from '../types';
import { Plus, Trash2, User } from 'lucide-react';

interface CharacterManagerProps {
  novelId: string;
}

export const CharacterManager: React.FC<CharacterManagerProps> = ({ novelId }) => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newCharacter, setNewCharacter] = useState({ name: '', description: '' });

  useEffect(() => {
    fetchCharacters();
  }, [novelId]);

  const fetchCharacters = async () => {
    const { data, error } = await supabase
      .from('characters')
      .select('*')
      .eq('novel_id', novelId)
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      setCharacters(data);
    }
  };

  const handleAddCharacter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCharacter.name) return;

    const { data, error } = await supabase
      .from('characters')
      .insert([{ ...newCharacter, novel_id: novelId }])
      .select()
      .single();

    if (!error && data) {
      setCharacters([data, ...characters]);
      setNewCharacter({ name: '', description: '' });
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('characters').delete().eq('id', id);
    if (!error) {
      setCharacters(characters.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
        <h2 className="font-semibold text-gray-700 flex items-center gap-2">
            <User size={18} />
            Characters
        </h2>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="p-1 hover:bg-gray-200 rounded-full transition-colors text-blue-600"
          title="Add Character"
        >
          <Plus size={20} />
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAddCharacter} className="p-4 border-b border-gray-200 bg-blue-50">
          <input
            type="text"
            placeholder="Name"
            className="w-full mb-2 px-2 py-1 border rounded text-sm"
            value={newCharacter.name}
            onChange={(e) => setNewCharacter({ ...newCharacter, name: e.target.value })}
            required
          />
          <textarea
            placeholder="Description / Personality"
            className="w-full mb-2 px-2 py-1 border rounded text-sm h-20 resize-none"
            value={newCharacter.description}
            onChange={(e) => setNewCharacter({ ...newCharacter, description: e.target.value })}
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
        {characters.map((char) => (
          <div key={char.id} className="border border-gray-200 rounded-md p-3 relative group hover:shadow-sm transition-shadow">
            <button
                onClick={() => handleDelete(char.id)}
                className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
            >
                <Trash2 size={14} />
            </button>
            <h3 className="font-semibold text-sm text-gray-800">{char.name}</h3>
            <p className="text-xs text-gray-600 mt-1 line-clamp-3">{char.description}</p>
          </div>
        ))}
        {characters.length === 0 && !isAdding && (
            <div className="text-center text-gray-400 text-sm mt-4">
                No characters added yet.
            </div>
        )}
      </div>
    </div>
  );
};
