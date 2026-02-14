
import React from 'react';
import { Part, MaterialType, PartType } from '../types';
import { ROBLOX_COLORS } from '../constants';

interface PropertiesProps {
  part: Part | null;
  onUpdate: (updates: Partial<Part>) => void;
}

interface PropertyRowProps {
  label: string;
  children: React.ReactNode;
}

const PropertyRow: React.FC<PropertyRowProps> = ({ label, children }) => (
  <div className="flex border-b border-gray-100 items-center min-h-[24px]">
    <div className="w-24 bg-gray-50 px-1 py-1 border-r border-gray-100 shrink-0 text-black font-bold">{label}</div>
    <div className="flex-1 px-1 py-1 flex items-center overflow-hidden text-black">{children}</div>
  </div>
);

export const Properties: React.FC<PropertiesProps> = ({ part, onUpdate }) => {
  if (!part) return null;

  const isVisual = part.type !== PartType.SCRIPT && part.type !== PartType.FOLDER;

  return (
    <div className="flex flex-col flex-1 h-full bg-[#d4d0c8] overflow-hidden">
      <div className="title-bar shrink-0 text-white font-bold">Properties - {part.name}</div>
      <div className="bg-white flex-1 overflow-y-scroll font-mono text-xs">
        <div className="bg-gray-200 px-1 font-bold border-b border-gray-300 text-black">Appearance</div>
        {isVisual && (
          <>
            <PropertyRow label="Color">
              <div className="flex flex-wrap gap-1">
                {ROBLOX_COLORS.map(c => (
                  <button 
                    key={c}
                    onClick={() => onUpdate({ color: c })}
                    className={`w-3 h-3 border border-gray-400 ${part.color === c ? 'ring-1 ring-black' : ''}`} 
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </PropertyRow>
            <PropertyRow label="Material">
              <select 
                className="w-full bg-white border border-gray-200 outline-none text-black font-bold"
                value={part.material}
                onChange={(e) => onUpdate({ material: e.target.value as MaterialType })}
              >
                {Object.values(MaterialType).map(m => (
                  <option key={m} value={m} className="text-black">{m}</option>
                ))}
              </select>
            </PropertyRow>
            <PropertyRow label="Transparency">
              <input 
                type="number" step="0.1" min="0" max="1" 
                value={part.transparency} 
                onChange={(e) => onUpdate({ transparency: parseFloat(e.target.value) || 0 })}
                className="w-full border border-gray-200 outline-none text-black font-bold"
              />
            </PropertyRow>
          </>
        )}

        <div className="bg-gray-200 px-1 font-bold border-y border-gray-300 text-black">Data</div>
        <PropertyRow label="Name">
          <input type="text" value={part.name} onChange={(e) => onUpdate({ name: e.target.value })} className="w-full border border-gray-200 outline-none px-0.5 text-black font-bold" />
        </PropertyRow>

        {isVisual && (
          <>
            <div className="bg-gray-200 px-1 font-bold border-y border-gray-300 text-black">Behavior</div>
            <PropertyRow label="Anchored">
              <div className="flex items-center space-x-2 w-full">
                <input type="checkbox" checked={part.anchored} onChange={(e) => onUpdate({ anchored: e.target.checked })} />
                <button onClick={() => onUpdate({ anchored: !part.anchored })} className={`flex-1 py-0.5 classic-button text-[10px] text-black font-bold ${part.anchored ? 'bg-blue-300' : ''}`}>ANCHOR</button>
              </div>
            </PropertyRow>
            <PropertyRow label="CanCollide">
              <input type="checkbox" checked={part.canCollide} onChange={(e) => onUpdate({ canCollide: e.target.checked })} />
            </PropertyRow>

            <div className="bg-gray-200 px-1 font-bold border-y border-gray-300 text-black">Transform</div>
            <PropertyRow label="Position">
              <div className="flex space-x-1">
                {['X', 'Y', 'Z'].map((axis, i) => (
                  <input key={axis} type="number" value={part.position[i]} onChange={(e) => {
                    const newPos = [...part.position] as [number, number, number];
                    newPos[i] = parseFloat(e.target.value) || 0;
                    onUpdate({ position: newPos });
                  }} className="w-10 border border-gray-200 outline-none text-[10px] text-black font-bold" />
                ))}
              </div>
            </PropertyRow>
            <PropertyRow label="Size">
              <div className="flex space-x-1">
                {['W', 'H', 'D'].map((axis, i) => (
                  <input key={axis} type="number" min="0.1" value={part.size[i]} onChange={(e) => {
                    const newSize = [...part.size] as [number, number, number];
                    newSize[i] = parseFloat(e.target.value) || 0.1;
                    onUpdate({ size: newSize });
                  }} className="w-10 border border-gray-200 outline-none text-[10px] text-black font-bold" />
                ))}
              </div>
            </PropertyRow>
          </>
        )}
      </div>
    </div>
  );
};
