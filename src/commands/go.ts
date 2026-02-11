/**
 * Go command - move player between rooms
 */

import { Direction } from '../types/index.js';
import { GameStateManager } from '../game/GameStateManager.js';
import { getRoom } from '../data/rooms.js';
import { look } from './look.js';

/**
 * Move the player in the specified direction
 * 
 * @param state - The game state manager
 * @param direction - The direction to move
 * @returns Result message describing what happened
 */
export function go(state: GameStateManager, direction: Direction): string {
  const roomId = state.getCurrentRoom();
  const room = getRoom(roomId);

  if (!room) {
    return 'You are in an unknown location.';
  }

  // Check if there's an exit in that direction
  const destinationId = room.exits.get(direction);
  
  if (!destinationId) {
    return `You can't go ${direction} from here.`;
  }

  // Check if the exit is locked
  const lockedExits = room.lockedExits || [];
  if (lockedExits.includes(direction)) {
    return getLockedMessage(direction, room.name);
  }

  // Move to the new room
  state.moveTo(destinationId);

  // Show the new room
  return look(state);
}

/**
 * Get a hint message for a locked exit
 */
function getLockedMessage(direction: Direction, roomName: string): string {
  // Provide contextual hints based on room and direction
  if (roomName === 'Server Room' && direction === 'north') {
    return 'The door to the hallway is locked tight. You notice a maintenance panel on the wall - perhaps there\'s something inside that could help?';
  }
  
  if (roomName === 'Building Exit') {
    return 'The exit door is sealed. You need a keycard AND the alarm must be disabled to leave.';
  }

  // Generic locked message
  return `The way ${direction} is locked. You need to find a way to open it.`;
}
