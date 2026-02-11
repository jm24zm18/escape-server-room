/**
 * Look command - displays current room information
 */

import { GameStateManager } from '../game/GameStateManager.js';
import { getRoom } from '../data/rooms.js';
import { getItem } from '../data/items.js';

/**
 * Display the current room's name, description, items, and exits
 * 
 * @param state - The game state manager
 * @returns Formatted room description string
 */
export function look(state: GameStateManager): string {
  const roomId = state.getCurrentRoom();
  const room = getRoom(roomId);

  if (!room) {
    return 'You are in an unknown location.';
  }

  const lines: string[] = [];

  // ASCII art if available
  if (room.asciiArt) {
    lines.push(room.asciiArt);
  }

  // Room name and description
  lines.push(`\n=== ${room.name} ===`);
  lines.push(room.description);

  // Items in the room
  if (room.items.length > 0) {
    const itemNames = room.items
      .map(itemId => {
        const item = getItem(itemId);
        return item ? item.name : itemId;
      })
      .join(', ');
    lines.push(`\nYou see: ${itemNames}`);
  } else {
    lines.push('\nYou see nothing notable.');
  }

  // Available exits
  const exits = Array.from(room.exits.keys());
  if (exits.length > 0) {
    const lockedExits = room.lockedExits || [];
    const exitDescriptions = exits.map(exit => {
      const isLocked = lockedExits.includes(exit);
      return isLocked ? `${exit} (locked)` : exit;
    });
    lines.push(`\nExits: ${exitDescriptions.join(', ')}`);
  } else {
    lines.push('\nExits: none');
  }

  return lines.join('\n');
}
