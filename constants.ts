import { GameGoal, ItemType, ZoneType } from './types';
import { 
  Trash2, Droplet, Archive, Box, Hammer, 
  Target, Flame, Sword, Shovel, Sprout 
} from 'lucide-react';

export const GAME_DURATION = 120; // seconds
export const MAX_INVENTORY_SLOTS_LIMIT = 10;
export const INITIAL_INVENTORY_SLOTS = 6;
export const EXPAND_COST_SECONDS = 10;

// Player Settings
export const PLAYER_SPEED = 40; // Percentage of screen per second
export const INTERACTION_RANGE = 15; // Percentage of screen distance

export const SCORES = {
  CLEAN: 5,
  WATER: 5,
  RECYCLE: 5,
  PLACE_CORRECT: 5,
  PLACE_WRONG: -5, // Per item
};

export const ACTION_DURATIONS = {
  CLEAN: 2000,
  WATER: 2000,
  RECYCLE: 2500,
  PLACE: 2500,
};

// Item mapping for recycling
export const RECYCLE_REWARDS: Partial<Record<ItemType, ItemType>> = {
  [ItemType.BROKEN_SCARECROW]: ItemType.SCARECROW,
  [ItemType.BROKEN_CHEST]: ItemType.CHEST,
  [ItemType.BROKEN_STAKE]: ItemType.STAKE,
};

export const SHOP_ITEMS = [
  ItemType.TARGET,
  ItemType.TORCH,
  ItemType.WEAPON_RACK
];

export const GOALS: GameGoal[] = [
  {
    zone: ZoneType.GRASS,
    requirements: [{ itemType: ItemType.SCARECROW, count: 3 }],
  },
  {
    zone: ZoneType.TRAINING,
    requirements: [
      { itemType: ItemType.STAKE, count: 2 },
      { itemType: ItemType.TARGET, count: 1 },
    ],
  },
  {
    zone: ZoneType.ENTRANCE,
    requirements: [
      { itemType: ItemType.CHEST, count: 1 },
      { itemType: ItemType.TORCH, count: 2 },
    ],
  },
  {
    zone: ZoneType.WEAPON,
    requirements: [{ itemType: ItemType.WEAPON_RACK, count: 1 }],
  },
];

export const ITEM_LABELS: Record<ItemType, string> = {
  [ItemType.DIRT]: 'Dirt',
  [ItemType.WITHERED_GRASS]: 'Withered Grass',
  [ItemType.BROKEN_SCARECROW]: 'Broken Scarecrow',
  [ItemType.BROKEN_CHEST]: 'Broken Chest',
  [ItemType.BROKEN_STAKE]: 'Broken Stake',
  [ItemType.SCARECROW]: 'Scarecrow',
  [ItemType.CHEST]: 'Chest',
  [ItemType.STAKE]: 'Stake',
  [ItemType.TARGET]: 'Target',
  [ItemType.TORCH]: 'Torch',
  [ItemType.WEAPON_RACK]: 'Weapon Rack',
};

// Helper to get zone based on coordinates (0-100)
export const getZone = (x: number, y: number): ZoneType => {
  if (x < 50 && y < 50) return ZoneType.GRASS;
  if (x >= 50 && y < 50) return ZoneType.TRAINING;
  if (x < 50 && y >= 50) return ZoneType.ENTRANCE;
  return ZoneType.WEAPON;
};

// Initial Level Generation
export const INITIAL_MAP_ITEMS = [
  // Grass Zone (Top Left)
  { id: 'd1', type: ItemType.DIRT, x: 10, y: 10, zone: ZoneType.GRASS },
  { id: 'd2', type: ItemType.DIRT, x: 30, y: 15, zone: ZoneType.GRASS },
  { id: 'w1', type: ItemType.WITHERED_GRASS, x: 15, y: 35, zone: ZoneType.GRASS },
  { id: 'w2', type: ItemType.WITHERED_GRASS, x: 40, y: 40, zone: ZoneType.GRASS },
  { id: 'bs1', type: ItemType.BROKEN_SCARECROW, x: 25, y: 25, zone: ZoneType.GRASS },
  { id: 'bs2', type: ItemType.BROKEN_SCARECROW, x: 10, y: 40, zone: ZoneType.GRASS },
  { id: 'bs3', type: ItemType.BROKEN_SCARECROW, x: 40, y: 10, zone: ZoneType.GRASS },

  // Training Zone (Top Right)
  { id: 'd3', type: ItemType.DIRT, x: 60, y: 10, zone: ZoneType.TRAINING },
  { id: 'w3', type: ItemType.WITHERED_GRASS, x: 80, y: 20, zone: ZoneType.TRAINING },
  { id: 'bst1', type: ItemType.BROKEN_STAKE, x: 70, y: 30, zone: ZoneType.TRAINING },
  { id: 'bst2', type: ItemType.BROKEN_STAKE, x: 90, y: 10, zone: ZoneType.TRAINING },
  { id: 'bst3', type: ItemType.BROKEN_STAKE, x: 85, y: 40, zone: ZoneType.TRAINING }, // Extra

  // Entrance Zone (Bottom Left)
  { id: 'd4', type: ItemType.DIRT, x: 20, y: 80, zone: ZoneType.ENTRANCE },
  { id: 'bc1', type: ItemType.BROKEN_CHEST, x: 10, y: 60, zone: ZoneType.ENTRANCE },
  { id: 'bc2', type: ItemType.BROKEN_CHEST, x: 35, y: 70, zone: ZoneType.ENTRANCE }, // Extra

  // Weapon Zone (Bottom Right)
  { id: 'd5', type: ItemType.DIRT, x: 70, y: 70, zone: ZoneType.WEAPON },
  { id: 'w4', type: ItemType.WITHERED_GRASS, x: 85, y: 85, zone: ZoneType.WEAPON },
];