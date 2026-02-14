
import { MaterialType, PartType, Part } from './types';

export const ROBLOX_COLORS = [
  '#f5f5f5', // White
  '#a3a2a5', // Medium Stone Grey
  '#635f62', // Dark Stone Grey
  '#1b2a35', // Black
  '#ff0000', // Bright Red
  '#00ff00', // Bright Green
  '#0000ff', // Bright Blue
  '#ffff00', // Bright Yellow
  '#ffaa00', // Bright Orange
  '#aa00ff', // Bright Violet
  '#ff00ff', // Magenta
  '#00ffff', // Cyan
  '#27462c', // Earth Green
  '#4b0082', // Indigo
];

export const INITIAL_PARTS: Part[] = [
  {
    id: 'workspace',
    name: 'Workspace',
    type: PartType.FOLDER,
    position: [0, 0, 0],
    size: [0, 0, 0],
    color: '',
    transparency: 0,
    anchored: true,
    canCollide: false,
    material: MaterialType.PLASTIC,
    castShadow: false,
    reflectance: 0,
  },
  {
    id: 'server-script-service',
    name: 'ServerScriptService',
    type: PartType.FOLDER,
    position: [0, 0, 0],
    size: [0, 0, 0],
    color: '',
    transparency: 0,
    anchored: true,
    canCollide: false,
    material: MaterialType.PLASTIC,
    castShadow: false,
    reflectance: 0,
  },
  {
    id: 'baseplate',
    name: 'Baseplate',
    type: PartType.BLOCK,
    parentId: 'workspace',
    position: [0, -1, 0],
    size: [100, 2, 100],
    color: '#3a7d2c',
    transparency: 0,
    anchored: true,
    canCollide: true,
    material: MaterialType.GRASS,
    castShadow: true,
    reflectance: 0,
  }
];

export const GRID_SIZE = 1;
