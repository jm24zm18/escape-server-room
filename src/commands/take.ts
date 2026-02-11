/**
 * Take command - pick up an item from the current room
 */

import { GameStateManager } from '../game/GameStateManager.js';
import { getRoom, rooms } from '../data/rooms.js';
import { getItem } from '../data/items.js';

/**
 * Take an item from the current room and add it to inventory
 * 
 * @param state - The game state manager
 * @param itemName - The item to take (kebab-case ID or display name)
 * @returns Result message
 */
export function take(state: GameStateManager, itemName: string): string {
  if (!itemName) {
    return 'Take what?';
  }

  // Get current room
  const roomId = state.getCurrentRoom();
  const room = getRoom(roomId);

  if (!room) {
    return 'You are in an unknown location.';
  }

  // Check if the item is in the room
  if (!room.items.includes(itemName)) {
    // Convert kebab-case to space-separated for friendly message
    const displayName = itemName.replace(/-/g, ' ');
    return `You don't see a "${displayName}" here.`;
  }

  // Get item data
  const item = getItem(itemName);
  if (!item) {
    return `You don't see a "${itemName.replace(/-/g, ' ')}" here.`;
  }

  // Check if the item is takeable
  if (!item.takeable) {
    return `You can't take the ${item.name.toLowerCase()}.`;
  }

  // Remove from room
  const roomData = rooms[roomId];
  const itemIndex = roomData.items.indexOf(itemName);
  if (itemIndex !== -1) {
    roomData.items.splice(itemIndex, 1);
  }

  // Add to inventory
  state.addItem(itemName);

  return `Taken: ${item.name}`;
}
