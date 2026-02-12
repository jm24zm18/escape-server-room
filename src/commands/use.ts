/**
 * Use command - use an item on a target to solve puzzles
 */

import { GameStateManager } from '../game/GameStateManager.js';
import { getRoom, rooms } from '../data/rooms.js';
import { getItem } from '../data/items.js';
import { getPuzzle, canSolvePuzzle } from '../data/puzzles.js';

/**
 * Use an item, optionally on a target
 * 
 * @param state - The game state manager
 * @param itemName - The item to use (kebab-case ID)
 * @param targetName - Optional target to use the item on (kebab-case ID)
 * @returns Result message
 */
export function use(state: GameStateManager, itemId: string, targetId?: string): string {
  if (!itemId) {
    return 'Use what?';
  }

  // Check if player has the item
  if (!state.hasItem(itemId)) {
    const itemData = getItem(itemId);
    const displayName = itemData ? itemData.name.toLowerCase() : itemId.replace(/-/g, ' ');
    // Don't add "a" before plural items (like "wire cutters")
    const article = displayName.includes(' ') || displayName.endsWith('s') ? '' : 'a ';
    return `You don't have ${article}${displayName}.`;
  }

  // Get item data
  const itemData = getItem(itemId);
  if (!itemData) {
    return `You don't have that.`;
  }

  // If no target specified, ask for one
  if (!targetId) {
    return `Use the ${itemData.name.toLowerCase()} on what?`;
  }

  // Check if target exists in current room (as item or feature)
  const roomId = state.getCurrentRoom();
  const room = getRoom(roomId);
  if (!room) {
    return 'You are in an unknown location.';
  }

  const targetInRoom = room.items.includes(targetId);
  const targetIsFeature = room.features && targetId in room.features;

  if (!targetInRoom && !targetIsFeature) {
    const targetDisplayName = targetId.replace(/-/g, '-');
    return `You don't see a "${targetDisplayName}" here.`;
  }

  // Check puzzle solutions based on item + target combinations
  const result = attemptPuzzleSolution(state, itemId, targetId, room.id);
  
  if (result) {
    return result;
  }

  // Generic "doesn't work" message
  return `Using the ${itemData.name.toLowerCase()} on the ${targetId.replace(/-/g, ' ')} doesn't seem to work.`;
}

/**
 * Attempt to solve a puzzle using an item on a target
 * Returns success message if puzzle solved, null if not applicable
 */
function attemptPuzzleSolution(
  state: GameStateManager,
  itemId: string,
  targetId: string,
  _roomId: string
): string | null {
  // Puzzle 1: Screwdriver on panel -> get keycard
  if (itemId === 'screwdriver' && targetId === 'panel') {
    if (state.isPuzzleSolved('getKeycard')) {
      return 'The maintenance panel is already open.';
    }

    // Solve the puzzle
    state.solvePuzzle('getKeycard');
    state.addItem('keycard');
    
    const puzzle = getPuzzle('getKeycard');
    return puzzle?.solveMessage || 'You open the panel and find something useful!';
  }

  // Puzzle 2: Wire cutters on alarm panel -> disable alarm
  if (itemId === 'wireCutters' && targetId === 'alarmPanel') {
    if (state.isPuzzleSolved('disableAlarm')) {
      return 'The alarm has already been disabled.';
    }

    // Check if in the security office where the alarm panel is
    if (state.getCurrentRoom() !== 'securityOffice') {
      return null; // Let the generic message handle it
    }

    // Solve the puzzle
    state.solvePuzzle('disableAlarm');
    
    // Unlock the exit door by removing the lock from the exit room
    const exitRoom = rooms.exit;
    if (exitRoom.lockedExits) {
      // The exit leads south to hallway, but the lock is on entering exit from hallway
      // We need to unlock the north exit from hallway to exit
      // Actually, looking at rooms, exit room has lockedExits, which might mean the player can't leave
      // But for the escape puzzle, the player needs to unlock the ability to "escape" through the door
      // Let's just track this via puzzle state
    }
    
    const puzzle = getPuzzle('disableAlarm');
    return puzzle?.solveMessage || 'You disable the alarm!';
  }

  // Puzzle 3: Keycard on exit door -> escape
  if (itemId === 'keycard' && (targetId === 'exitDoor' || targetId === 'keycardReader')) {
    if (state.isPuzzleSolved('escapeBuilding')) {
      return 'You have already escaped!';
    }

    // Check if in the exit room
    if (state.getCurrentRoom() !== 'exit') {
      return null; // Let the generic message handle it
    }

    // Check if alarm is disabled first
    if (!state.isPuzzleSolved('disableAlarm')) {
      return 'You swipe the keycard, but the door remains locked. A red warning light flashes - the alarm must be disabled first!';
    }

    // Solve the puzzle and win!
    state.solvePuzzle('escapeBuilding');
    state.setGameOver(true);
    
    const puzzle = getPuzzle('escapeBuilding');
    return puzzle?.solveMessage || 'You escape the building!';
  }

  // No puzzle matched
  return null;
}
