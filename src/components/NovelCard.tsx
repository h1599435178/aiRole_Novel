import React from 'react';
import { Novel } from '../types';
import { Link } from 'react-router-dom';
import { BookOpen, Trash2 } from 'lucide-react';

interface NovelCardProps {
  novel: Novel;
  onDelete: (id: string) => void;
}

export const NovelCard: React.FC<NovelCardProps> = ({ novel, onDelete }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="h-48 bg-gray-200 relative">
        {novel.cover_url ? (
          <img
            src={novel.cover_url}
            alt={novel.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <BookOpen size={48} />
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-xl font-semibold mb-2 truncate">{novel.title}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {novel.description || 'No description'}
        </p>
        <div className="flex justify-between items-center">
          <Link
            to={`/novels/${novel.id}`}
            className="text-blue-600 hover:text-blue-800 font-medium text-sm"
          >
            Open Workspace
          </Link>
          <button
            onClick={(e) => {
              e.preventDefault();
              onDelete(novel.id);
            }}
            className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50 transition-colors"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
