import React, { useState } from 'react';
import { Chapter } from '../types';
import { Plus, FileText, Database } from 'lucide-react';
import { SourcesManager } from './SourcesManager';

interface ChapterListProps {
  chapters: Chapter[];
  activeChapterId: string | null;
  onSelectChapter: (id: string) => void;
  onCreateChapter: () => void;
  novelId: string;
}

export const ChapterList: React.FC<ChapterListProps> = ({
  chapters,
  activeChapterId,
  onSelectChapter,
  onCreateChapter,
  novelId,
}) => {
  const [view, setView] = useState<'chapters' | 'sources'>('chapters');
  return (
    <div className="flex-1 flex flex-col">
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex">
            <button
              onClick={() => setView('chapters')}
              className={`px-4 py-2 text-sm font-medium ${view === 'chapters' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-800'}`}
            >
              Chapters
            </button>
            <button
              onClick={() => setView('sources')}
              className={`px-4 py-2 text-sm font-medium ${view === 'sources' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-gray-800'}`}
            >
              Sources
            </button>
          </div>
          {view === 'chapters' && (
            <button
              onClick={onCreateChapter}
              className="p-1 hover:bg-gray-200 rounded-full transition-colors text-blue-600"
              title="New Chapter"
            >
              <Plus size={20} />
            </button>
          )}
          {view === 'sources' && (
            <div className="text-blue-600">
              <Database size={18} />
            </div>
          )}
        </div>
      </div>
      {view === 'chapters' ? (
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {chapters.map((chapter) => (
            <button
              key={chapter.id}
              onClick={() => onSelectChapter(chapter.id)}
              className={`w-full text-left px-3 py-2 rounded-md flex items-center space-x-2 transition-colors ${
                activeChapterId === chapter.id
                  ? 'bg-blue-50 text-blue-700'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              <FileText size={16} />
              <span className="truncate text-sm font-medium">{chapter.title || 'Untitled Chapter'}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <SourcesManager novelId={novelId} />
        </div>
      )}
    </div>
  );
};
