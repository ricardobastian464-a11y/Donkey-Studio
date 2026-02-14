
import React from 'react';

interface PlayMenuProps {
  onResume: () => void;
  onReset: () => void;
  onLeave: () => void;
}

export const PlayMenu: React.FC<PlayMenuProps> = ({ onResume, onReset, onLeave }) => {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] flex items-center justify-center">
      <div className="classic-panel p-1 w-64 shadow-2xl">
        <div className="title-bar mb-1">
          <span>Game Menu</span>
          <button onClick={onResume} className="px-1 hover:bg-red-600">×</button>
        </div>
        <div className="flex flex-col space-y-1 p-2">
          <button className="classic-button py-2 font-bold text-sm" onClick={onResume}>
            Resume Game
          </button>
          <button className="classic-button py-2 font-bold text-sm" onClick={onReset}>
            Reset Character
          </button>
          <div className="h-px bg-gray-400 my-1" />
          <button className="classic-button py-2 font-bold text-sm bg-red-100 hover:bg-red-200" onClick={onLeave}>
            Leave Game
          </button>
        </div>
      </div>
    </div>
  );
};
