/**
 * Puzzle definitions for Escape the Server Room
 */

import { Puzzle } from '../types/index.js';

/**
 * All puzzles in the game
 * 
 * Puzzle flow:
 * 1. Get keycard from panel (requires screwdriver)
 * 2. Disable alarm (requires wire cutters)
 * 3. Escape through exit (requires keycard AND disabled alarm)
 */
export const puzzles: Record<string, Puzzle> = {
  getKeycard: {
    id: 'getKeycard',
    name: 'Retrieve Keycard',
    description: 'Open the maintenance panel to retrieve the hidden keycard',
    solved: false,
    requiredItems: ['screwdriver'],
    solveMessage: 'You unscrew the maintenance panel and find a security keycard hidden inside!'
  },

  disableAlarm: {
    id: 'disableAlarm',
    name: 'Disable Security Alarm',
    description: 'Cut the alarm system wires to disable the security alarm',
    solved: false,
    requiredItems: ['wireCutters'],
    solveMessage: 'You cut through the alarm wires with the wire cutters. The red warning light flickers and dies. The alarm is now disabled.'
  },

  escapeBuilding: {
    id: 'escapeBuilding',
    name: 'Escape the Building',
    description: 'Use the keycard at the exit door to escape the building',
    solved: false,
    requiredItems: ['keycard'],
    dependsOn: ['disableAlarm'],
    solveMessage: 'You swipe the keycard at the exit door. With the alarm disabled, the door unlocks with a satisfying click. You push through into the cool night air - you\'ve escaped!'
  }
};

/**
 * Get a puzzle by ID
 */
export function getPuzzle(id: string): Puzzle | undefined {
  return puzzles[id];
}

/**
 * Check if a puzzle exists
 */
export function puzzleExists(id: string): boolean {
  return id in puzzles;
}

/**
 * Get all puzzle IDs
 */
export function getAllPuzzleIds(): string[] {
  return Object.keys(puzzles);
}

/**
 * Check if a puzzle can be solved with the given items and solved puzzles
 */
export function canSolvePuzzle(
  puzzleId: string,
  inventory: string[],
  solvedPuzzles: string[]
): boolean {
  const puzzle = puzzles[puzzleId];
  if (!puzzle || puzzle.solved) return false;

  // Check if all required items are in inventory
  const hasAllItems = puzzle.requiredItems.every(item => inventory.includes(item));
  if (!hasAllItems) return false;

  // Check if all dependencies are solved
  if (puzzle.dependsOn) {
    const dependenciesMet = puzzle.dependsOn.every(dep => solvedPuzzles.includes(dep));
    if (!dependenciesMet) return false;
  }

  return true;
}
