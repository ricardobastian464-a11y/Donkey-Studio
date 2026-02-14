
import React from 'react';
import { Part, PartType } from '../types';
import { Folder, Box, Flag, Zap, ScrollText } from 'lucide-react';

interface ExplorerProps {
  parts: Part[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  // Fix for Error in file App.tsx on line 502: Add onReparent to interface
  onReparent: (partId: string, newParentId: string | undefined) => void;
}

// Fix for Error in file App.tsx on line 502: Destructure onDelete and onReparent
export const Explorer: React.FC<ExplorerProps> = ({ parts, selectedId, onSelect, onDelete, onReparent }) => {
  const getIcon = (type: PartType) => {
    switch (type) {
      case PartType.SPAWN: return <Flag size={14} className="text-gray-600" />;
      case PartType.KILL_BRICK: return <Zap size={14} className="text-red-600" />;
      case PartType.SCRIPT: return <ScrollText size={14} className="text-green-600" />;
      case PartType.FOLDER: return <Folder size={14} className="text-yellow-600" />;
      default: return <Box size={14} className="text-blue-600" />;
    }
  };

  const renderHierarchy = (parentId: string | undefined, depth: number = 0) => {
    return parts
      .filter(p => p.parentId === parentId)
      .map(part => (
        <React.Fragment key={part.id}>
          <div
            onClick={(e) => { e.stopPropagation(); onSelect(part.id); }}
            className={`flex items-center space-x-1 p-0.5 cursor-pointer hover:bg-[#b0c4de] ${
              selectedId === part.id ? 'bg-[#3169c6] text-white' : ''
            }`}
            style={{ paddingLeft: `${depth * 12 + 4}px` }}
          >
            {getIcon(part.type)}
            <span className="truncate">{part.name}</span>
          </div>
          {renderHierarchy(part.id, depth + 1)}
        </React.Fragment>
      ));
  };

  // Root level is objects with no parent, or explicitly workspace/serverscriptservice
  const rootObjects = parts.filter(p => !p.parentId);

  return (
    <div className="flex flex-col h-full bg-[#d4d0c8]">
      <div className="title-bar shrink-0">
        <span>Explorer</span>
        <button className="px-1 hover:bg-red-500">×</button>
      </div>
      <div className="bg-white flex-1 overflow-y-auto p-1 font-mono text-xs select-none">
        {renderHierarchy(undefined)}
      </div>
    </div>
  );
};
