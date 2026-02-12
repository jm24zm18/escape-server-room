/**
 * Core game types and interfaces for Escape the Server Room
 */

/**
 * Direction type for movement between rooms
 */
export type Direction = 'north' | 'south' | 'east' | 'west' | 'up' | 'down';

/**
 * Room feature - an examineable object in a room (not takeable)
 */
export interface RoomFeature {
  id: string;
  name: string;
  description: string;
}

/**
 * Room interface - represents a location in the game
 */
export interface Room {
  id: string;
  name: string;
  description: string;
  exits: Map<Direction, string>;
  items: string[];
  asciiArt?: string;
  lockedExits?: Direction[];
  features?: Record<string, RoomFeature>;
}

/**
 * Item interface - represents objects the player can interact with
 */
export interface Item {
  id: string;
  name: string;
  description: string;
  takeable: boolean;
  useWith?: string;
  usedMessage?: string;
}

/**
 * Puzzle interface - represents challenges the player must solve
 */
export interface Puzzle {
  id: string;
  name: string;
  description: string;
  solved: boolean;
  requiredItems: string[];
  dependsOn?: string[];
  solveMessage: string;
}

/**
 * Game state interface - tracks the current state of the game
 */
export interface GameState {
  currentRoom: string;
  inventory: string[];
  puzzlesSolved: string[];
  gameOver: boolean;
  won: boolean;
  turnCount: number;
  botLocation?: string;
}

/**
 * Command types available to the player
 */
export type CommandType = 'look' | 'go' | 'take' | 'drop' | 'use' | 'inventory' | 'help' | 'quit' | 'examine' | 'restart';

/**
 * Command payload union - all possible command structures
 */
export type CommandPayload =
  | { type: 'look' }
  | { type: 'go'; direction: Direction }
  | { type: 'take'; itemId: string }
  | { type: 'drop'; itemId: string }
  | { type: 'use'; itemId: string; targetId?: string }
  | { type: 'inventory' }
  | { type: 'help' }
  | { type: 'quit' }
  | { type: 'examine'; targetId: string }
  | { type: 'restart' };
