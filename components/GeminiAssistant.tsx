
import React, { useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { Part, PartType } from '../types';
import { Sparkles, Loader2 } from 'lucide-react';

interface GeminiAssistantProps {
  onGenerate: (parts: Part[]) => void;
}

export const GeminiAssistant: React.FC<GeminiAssistantProps> = ({ onGenerate }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate a list of 3D parts for a classic blocky level based on this request: "${prompt}". 
        Return an array of objects representing parts. 
        Types are 'BLOCK', 'KILL_BRICK'. 
        Colors must be hex. 
        Position and size are arrays of 3 numbers.
        Sizes should be between 1 and 20. Positions should be between -50 and 50.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                type: { type: Type.STRING },
                position: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                size: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                color: { type: Type.STRING },
              },
              required: ['name', 'type', 'position', 'size', 'color']
            }
          }
        }
      });

      const generatedData = JSON.parse(response.text);
      const newParts: Part[] = generatedData.map((d: any) => ({
        ...d,
        id: `gen-${Date.now()}-${Math.random()}`,
        transparency: 0,
        type: d.type as PartType
      }));

      onGenerate(newParts);
      setPrompt('');
    } catch (err) {
      console.error("AI Generation Error:", err);
      alert("Failed to generate parts. Please try a different prompt.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="classic-panel p-2 flex flex-col w-64 shadow-lg border-2 border-blue-600">
      <div className="flex items-center space-x-1 mb-2">
        <Sparkles size={16} className="text-yellow-600" />
        <span className="font-bold text-xs uppercase tracking-tight">AI Level Assistant</span>
      </div>
      <textarea
        className="w-full h-16 border border-gray-400 p-1 text-xs outline-none font-mono resize-none mb-2"
        placeholder="e.g., 'a spiral staircase of rainbow blocks' or 'a parkour course with traps'"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        disabled={loading}
      />
      <button 
        className={`classic-button flex items-center justify-center py-1 font-bold text-xs ${loading ? 'opacity-50' : ''}`}
        onClick={handleGenerate}
        disabled={loading}
      >
        {loading ? <Loader2 className="animate-spin mr-1" size={12} /> : null}
        {loading ? 'Thinking...' : 'Generate Blocky Objects'}
      </button>
    </div>
  );
};
