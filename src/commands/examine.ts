/**
 * Examine command - shows detailed description of items and room features
 */

import { GameStateManager } from '../game/GameStateManager.js';
import { getRoom } from '../data/rooms.js';
import { getItem } from '../data/items.js';

/**
 * Examine an item or room feature in detail
 * 
 * @param state - The game state manager
 * @param target - The item or feature to examine (kebab-case ID)
 * @returns Detailed description string
 */
export function examine(state: GameStateManager, target: string): string {
  if (!target) {
    return 'Examine what?';
  }

  // 1. Check inventory first
  const inventory = state.getInventory();
  if (inventory.includes(target)) {
    const item = getItem(target);
    if (item) {
      return formatDescription(item.name, item.description);
    }
  }

  // 2. Check items in the current room
  const roomId = state.getCurrentRoom();
  const room = getRoom(roomId);

  if (!room) {
    return 'You are in an unknown location.';
  }

  // Check if target is an item in the room
  if (room.items.includes(target)) {
    const item = getItem(target);
    if (item) {
      return formatDescription(item.name, item.description);
    }
  }

  // 3. Check room features
  if (room.features && target in room.features) {
    const feature = room.features[target];
    return formatDescription(feature.name, feature.description);
  }

  // 4. Target not found
  return `You don't see a "${target.replace(/-/g, ' ')}" here.`;
}

/**
 * Format a description for display with name header
 */
function formatDescription(name: string, description: string): string {
  const lines: string[] = [];
  lines.push(`=== ${name} ===`);
  lines.push(description);
  return lines.join('\n');
}
