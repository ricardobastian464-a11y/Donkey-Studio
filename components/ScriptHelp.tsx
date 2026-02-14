
import React from 'react';

export const ScriptHelp: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4">
      <div className="classic-panel w-96 max-h-[80vh] overflow-y-auto">
        <div className="title-bar">
          <span>Donkey Lang Documentation</span>
          <button onClick={onClose} className="px-1 hover:bg-red-500">×</button>
        </div>
        <div className="p-3 text-xs font-mono space-y-3">
          <p className="font-bold underline">How it works:</p>
          <p>Donkey is a simple language for block builders. Type these rules into the Script property of any part.</p>
          
          <div className="bg-gray-100 p-2 border border-gray-400">
            <p className="font-bold">Event: Touching</p>
            <p>when player touches [PartName]</p>
            <p className="mt-1 font-bold">Actions (must be on same block):</p>
            <ul className="list-disc ml-4">
              <li>player jump</li>
              <li>player die</li>
              <li>[PartName] disappear</li>
            </ul>
          </div>

          <p className="font-bold">Example Script:</p>
          <div className="bg-black text-green-400 p-2 text-[10px]">
            when player touches tramp1<br/>
            player jump<br/>
            <br/>
            when player touches trapdoor<br/>
            trapdoor disappear
          </div>

          <div className="h-px bg-gray-400 my-2" />
          <p className="italic">Tip: Case doesn't matter, but part names must match exactly what you named them in the Explorer!</p>
          
          <button className="classic-button w-full py-1 mt-4 font-bold" onClick={onClose}>Close Help</button>
        </div>
      </div>
    </div>
  );
};
