
import React from 'react';
import { ToolType } from '../types';
import { MousePointer2, Move, Maximize, RotateCw, Trash2, Paintbrush } from 'lucide-react';
import { ROBLOX_COLORS } from '../constants';

interface ToolbarProps {
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;
  paintColor: string;
  setPaintColor: (color: string) => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ activeTool, setActiveTool, paintColor, setPaintColor }) => {
  const tools = [
    { type: ToolType.SELECT, icon: <MousePointer2 size={18} />, label: 'Select' },
    { type: ToolType.MOVE, icon: <Move size={18} />, label: 'Move' },
    { type: ToolType.SCALE, icon: <Maximize size={18} />, label: 'Scale' },
    { type: ToolType.ROTATE, icon: <RotateCw size={18} />, label: 'Rotate' },
    { type: ToolType.PAINT, icon: <Paintbrush size={18} />, label: 'Paint' },
    { type: ToolType.DELETE, icon: <Trash2 size={18} />, label: 'Delete' },
  ];

  return (
    <div className="flex flex-col space-y-2">
      {tools.map((tool) => (
        <div key={tool.type} className="flex flex-col items-center">
          <button
            title={tool.label}
            onClick={() => setActiveTool(tool.type)}
            className={`classic-button p-2 flex items-center justify-center w-10 h-10 ${
              activeTool === tool.type ? 'bg-blue-300' : ''
            }`}
          >
            {tool.icon}
          </button>
          
          {tool.type === ToolType.PAINT && activeTool === ToolType.PAINT && (
            <div className="mt-2 classic-panel p-1 flex flex-col space-y-1 w-10 absolute left-12 bg-[#d4d0c8]">
              {ROBLOX_COLORS.slice(0, 10).map(color => (
                <button
                  key={color}
                  onClick={() => setPaintColor(color)}
                  className={`w-full h-6 border-2 ${paintColor === color ? 'border-white' : 'border-gray-600'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
