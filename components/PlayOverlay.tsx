
import React from 'react';

interface PlayOverlayProps {
  jumpHeight: number;
  setJumpHeight: (val: number) => void;
}

export const PlayOverlay: React.FC<PlayOverlayProps> = ({ jumpHeight, setJumpHeight }) => {
  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 flex flex-col items-center space-y-2 pointer-events-none">
      <div className="bg-black/50 text-white px-4 py-2 rounded-full font-bold text-sm backdrop-blur-sm border border-white/20">
        CONTROLS: W,A,S,D to move | SPACE to jump
      </div>
      
      <div className="bg-black/50 text-white px-3 py-1 rounded-md text-xs backdrop-blur-sm border border-white/10 pointer-events-auto flex items-center space-x-2">
        <label className="font-bold">Jump Height:</label>
        <input 
          type="number" 
          step="0.05" 
          value={jumpHeight} 
          onChange={(e) => setJumpHeight(parseFloat(e.target.value) || 0)}
          className="bg-black/30 border border-white/20 text-white w-16 px-1 rounded outline-none"
        />
      </div>
    </div>
  );
};
