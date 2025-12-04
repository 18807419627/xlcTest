export enum ZoneType {
  GRASS = 'GRASS',
  TRAINING = 'TRAINING',
  ENTRANCE = 'ENTRANCE',
  WEAPON = 'WEAPON',
}

export enum ItemType {
  // Environmental
  DIRT = 'DIRT',
  WITHERED_GRASS = 'WITHERED_GRASS',
  
  // Broken Items
  BROKEN_SCARECROW = 'BROKEN_SCARECROW',
  BROKEN_CHEST = 'BROKEN_CHEST',
  BROKEN_STAKE = 'BROKEN_STAKE',

  // Collectible/Placeable Items
  SCARECROW = 'SCARECROW',
  CHEST = 'CHEST',
  STAKE = 'STAKE',
  TARGET = 'TARGET',
  TORCH = 'TORCH',
  WEAPON_RACK = 'WEAPON_RACK',
}

export interface MapItem {
  id: string;
  type: ItemType;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  zone: ZoneType;
  isPlaced?: boolean; // If true, it was placed by player
}

export interface InventorySlot {
  itemType: ItemType;
  count: number;
}

export interface GameGoal {
  zone: ZoneType;
  requirements: {
    itemType: ItemType;
    count: number;
  }[];
}

export type ActionType = 'CLEAN' | 'WATER' | 'RECYCLE' | 'PLACE' | 'EXPAND_BAG';

export interface ActiveAction {
  type: ActionType;
  targetId?: string; // ID of map item being acted on
  startTime: number;
  duration: number; // ms
  targetPosition?: { x: number, y: number }; // For placement visual
}

export enum GameStatus {
  INIT = 'INIT',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  ENDED = 'ENDED',
}
