import React, { ReactNode } from 'react';

interface EditorLayoutProps {
  sidebar: ReactNode;
  editor: ReactNode;
  aiPanel: ReactNode;
}

export const EditorLayout: React.FC<EditorLayoutProps> = ({ sidebar, editor, aiPanel }) => {
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Left Sidebar - Chapter Navigation */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {sidebar}
      </div>

      {/* Center - Main Editor */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto min-h-screen bg-white shadow-sm my-8 p-12">
          {editor}
        </div>
      </div>

      {/* Right Sidebar - AI Tools */}
      <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
        {aiPanel}
      </div>
    </div>
  );
};
