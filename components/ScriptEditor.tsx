
import React, { useState, useRef, useEffect } from 'react';
import { Part } from '../types';

const KEYWORDS = ['when', 'player', 'touches', 'jump', 'die', 'disappear', 'appear', 'wait'];

export const ScriptEditor: React.FC<{ 
  part: Part, 
  onUpdate: (src: string) => void,
  onClose: () => void 
}> = ({ part, onUpdate, onClose }) => {
  const [source, setSource] = useState(part.source || '');
  const [suggestion, setSuggestion] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const findSuggestion = (text: string) => {
    const words = text.split(/\s+/);
    const lastWord = words[words.length - 1].toLowerCase();
    if (!lastWord) return '';
    const match = KEYWORDS.find(k => k.startsWith(lastWord));
    return match ? match.slice(lastWord.length) : '';
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setSource(val);
    setSuggestion(findSuggestion(val));
    onUpdate(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab' && suggestion) {
      e.preventDefault();
      const newVal = source + suggestion + ' ';
      setSource(newVal);
      setSuggestion('');
      onUpdate(newVal);
    }
  };

  return (
    <div className="classic-panel flex flex-col h-full w-full shadow-2xl overflow-hidden">
      <div className="title-bar shrink-0">
        <span>Script Editor - {part.name}</span>
        <div className="flex space-x-2">
          <button onClick={onClose} className="px-2 hover:bg-red-500">×</button>
        </div>
      </div>
      <div className="relative flex-1 bg-white p-2 font-mono text-xs">
        <div className="absolute inset-2 pointer-events-none whitespace-pre-wrap text-gray-300">
          {source}<span className="text-gray-400 opacity-50">{suggestion}</span>
        </div>
        <textarea
          ref={textareaRef}
          className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] bg-transparent text-black outline-none border-none resize-none overflow-auto"
          spellCheck={false}
          value={source}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
      </div>
      <div className="bg-[#d4d0c8] p-1 text-[10px] border-t border-gray-400 flex justify-between items-center text-gray-700">
        <span>Line: {source.split('\n').length}, Col: {source.length}</span>
        <span>Donkey Language v0.1</span>
      </div>
    </div>
  );
};
