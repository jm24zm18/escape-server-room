import test from 'node:test';
import assert from 'node:assert';
import { GameStateManager } from '../src/game/GameStateManager.js';
import { routeCommand } from '../src/game/commandRouter.js';
import { parseInput } from '../src/game/parser.js';

test('Puzzles - Puzzle solving flow', () => {
  const state = new GameStateManager();
  
  // 1. Initially, no puzzles solved
  assert.strictEqual(state.getSolvedPuzzles().length, 0);

  // 2. Try to use screwdriver on panel in server room
  // First we need to find the screwdriver. It should be in the break room or security office.
  // Actually, let's just cheat and add it to inventory for testing the puzzle logic.
  state.addToInventory('screwdriver');
  
  const result = routeCommand(parseInput('use screwdriver on panel'), state);
  assert.ok(state.isPuzzleSolved('getKeycard'), 'Puzzle getKeycard should be solved');
  assert.ok(state.getInventory().includes('keycard'), 'Should have keycard now');
});

test('Puzzles - Dependencies', () => {
  const state = new GameStateManager();
  state.addToInventory('keycard');
  
  // Try to escape without disabling alarm
  state.setCurrentRoom('exit');
  const result = routeCommand(parseInput('use keycard on door'), state);
  assert.ok(result.message.includes('alarm'), 'Should warn about alarm');
  assert.strictEqual(state.isPuzzleSolved('escapeBuilding'), false);
  
  // Now solve alarm puzzle
  state.solvePuzzle('disableAlarm');
  
  // Now try to escape
  const result2 = routeCommand(parseInput('use keycard on door'), state);
  assert.ok(state.isPuzzleSolved('escapeBuilding'), 'Should escape now');
  assert.strictEqual(state.hasWon(), true);
});
