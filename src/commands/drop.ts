/**
 * Drop command - drop an item from inventory into the current room
 */

import { GameStateManager } from '../game/GameStateManager.js';
import { getRoom, rooms } from '../data/rooms.js';
import { getItem } from '../data/items.js';

/**
 * Drop an item from inventory into the current room
 * 
 * @param state - The game state manager
 * @param itemName - The item to drop (kebab-case ID)
 * @returns Result message
 */
export function drop(state: GameStateManager, itemName: string): string {
  if (!itemName) {
    return 'Drop what?';
  }

  // Check if player has the item
  if (!state.hasItem(itemName)) {
    const displayName = itemName.replace(/-/g, ' ');
    return `You don't have a "${displayName}".`;
  }

  // Get item data
  const item = getItem(itemName);
  if (!item) {
    return `You don't have a "${itemName.replace(/-/g, ' ')}".`;
  }

  // Get current room
  const roomId = state.getCurrentRoom();
  const room = getRoom(roomId);

  if (!room) {
    return 'You are in an unknown location.';
  }

  // Remove from inventory
  state.removeItem(itemName);

  // Add to room
  const roomData = rooms[roomId];
  roomData.items.push(itemName);

  return `Dropped: ${item.name}`;
}
