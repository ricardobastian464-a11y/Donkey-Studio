
export enum ToolType {
  SELECT = 'SELECT',
  MOVE = 'MOVE',
  SCALE = 'SCALE',
  ROTATE = 'ROTATE',
  PAINT = 'PAINT',
  DELETE = 'DELETE'
}

export enum PartType {
  BLOCK = 'BLOCK',
  SPAWN = 'SPAWN',
  KILL_BRICK = 'KILL_BRICK',
  NPC = 'NPC',
  LIGHT = 'LIGHT',
  SCRIPT = 'SCRIPT',
  FOLDER = 'FOLDER'
}

export enum MaterialType {
  PLASTIC = 'Plastic',
  WOOD = 'Wood',
  SLATE = 'Slate',
  CONCRETE = 'Concrete',
  METAL = 'Metal',
  GRASS = 'Grass',
  NEON = 'Neon'
}

export interface Part {
  id: string;
  name: string;
  type: PartType;
  parentId?: string;
  position: [number, number, number];
  size: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  transparency: number;
  anchored: boolean;
  canCollide: boolean;
  material: MaterialType;
  castShadow: boolean;
  reflectance: number;
  intensity?: number;
  range?: number;
  script?: string; // Legacy field
  source?: string; // New script source field
}

export type EditorMode = 'EDIT' | 'PLAY';
