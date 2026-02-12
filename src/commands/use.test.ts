/**
 * Tests for use command
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { use } from './use.js';
import { GameStateManager } from '../game/GameStateManager.js';
import { rooms } from '../data/rooms.js';

describe('use command', () => {
  let state: GameStateManager;

  beforeEach(() => {
    state = new GameStateManager();
    // Reset room items to initial state
    rooms.serverRoom.items = ['screwdriver', 'panel'];
    rooms.breakRoom.items = ['coffeeMug', 'manual', 'vendingMachine', 'coffeeMachine'];
    rooms.securityOffice.items = ['badge', 'wireCutters', 'alarmPanel', 'keycardReader'];
    rooms.exit.items = ['exitDoor'];
  });

  describe('basic validation', () => {
    it('should ask "Use what?" when no item provided', () => {
      const result = use(state, '');
      assert.strictEqual(result, 'Use what?');
    });

    it('should show "don\'t have that" when player lacks the item', () => {
      const result = use(state, 'screwdriver');
      assert.strictEqual(result, "You don't have a screwdriver.");
    });

    it('should show proper item name in message for missing item', () => {
      const result = use(state, 'wireCutters');
      assert.strictEqual(result, "You don't have wire cutters.");
    });

    it('should ask "Use it on what?" when no target provided', () => {
      state.addItem('screwdriver');
      const result = use(state, 'screwdriver');
      assert.strictEqual(result, 'Use the screwdriver on what?');
    });

    it('should ask for target with keycard', () => {
      state.addItem('keycard');
      const result = use(state, 'keycard');
      assert.strictEqual(result, 'Use the security keycard on what?');
    });
  });

  describe('target validation', () => {
    it('should show "don\'t see that here" for invalid target', () => {
      state.addItem('screwdriver');
      const result = use(state, 'screwdriver', 'nonexistent');
      assert.strictEqual(result, 'You don\'t see a "nonexistent" here.');
    });

    it('should find target in room items', () => {
      state.addItem('screwdriver');
      // panel is in server room
      const result = use(state, 'screwdriver', 'panel');
      // Should attempt to solve puzzle (will succeed since panel exists)
      assert.ok(!result.includes("don't see"));
    });

    it('should find target in room features', () => {
      state.addItem('wireCutters');
      state.moveTo('securityOffice');
      // alarm-panel is a feature in security office
      const result = use(state, 'wireCutters', 'alarm-panel');
      // Should solve the puzzle
      assert.ok(result.includes('cut'));
    });

    it('should not find target from different room', () => {
      state.addItem('wireCutters');
      // Player is in server room by default, alarm panel is in security office
      const result = use(state, 'wireCutters', 'alarm-panel');
      assert.strictEqual(result, 'You don\'t see a "alarm-panel" here.');
    });
  });

  describe('puzzle: getKeycard (screwdriver on panel)', () => {
    it('should solve getKeycard puzzle with screwdriver on panel', () => {
      state.addItem('screwdriver');
      const result = use(state, 'screwdriver', 'panel');
      
      assert.ok(state.isPuzzleSolved('getKeycard'));
      assert.ok(result.includes('panel'));
      assert.ok(result.includes('keycard'));
    });

    it('should add keycard to inventory when puzzle solved', () => {
      state.addItem('screwdriver');
      use(state, 'screwdriver', 'panel');
      
      assert.ok(state.hasItem('keycard'));
    });

    it('should show already open message if puzzle already solved', () => {
      state.addItem('screwdriver');
      state.solvePuzzle('getKeycard');
      
      const result = use(state, 'screwdriver', 'panel');
      assert.strictEqual(result, 'The maintenance panel is already open.');
    });
  });

  describe('puzzle: disableAlarm (wire cutters on alarm panel)', () => {
    beforeEach(() => {
      state.moveTo('securityOffice');
    });

    it('should solve disableAlarm puzzle with wire cutters on alarm panel', () => {
      state.addItem('wireCutters');
      const result = use(state, 'wireCutters', 'alarmPanel');
      
      assert.ok(state.isPuzzleSolved('disableAlarm'));
      assert.ok(result.includes('cut'));
      assert.ok(result.includes('alarm'));
    });

    it('should show already disabled message if puzzle already solved', () => {
      state.addItem('wireCutters');
      state.solvePuzzle('disableAlarm');
      
      const result = use(state, 'wireCutters', 'alarmPanel');
      assert.strictEqual(result, 'The alarm has already been disabled.');
    });

    it('should not solve alarm puzzle from wrong room', () => {
      state.moveTo('serverRoom');
      state.addItem('wireCutters');
      // There's no alarm panel in server room
      const result = use(state, 'wireCutters', 'alarm-panel');
      assert.strictEqual(result, 'You don\'t see a "alarm-panel" here.');
    });
  });

  describe('puzzle: escapeBuilding (keycard on exit door)', () => {
    beforeEach(() => {
      state.moveTo('exit');
    });

    it('should fail without alarm disabled', () => {
      state.addItem('keycard');
      const result = use(state, 'keycard', 'exitDoor');
      
      assert.ok(!state.isPuzzleSolved('escapeBuilding'));
      assert.ok(result.includes('alarm'));
      assert.ok(result.includes('disabled'));
    });

    it('should solve escapeBuilding puzzle with keycard on exit door when alarm disabled', () => {
      state.addItem('keycard');
      state.solvePuzzle('disableAlarm');
      
      const result = use(state, 'keycard', 'exitDoor');
      
      assert.ok(state.isPuzzleSolved('escapeBuilding'));
      assert.ok(state.isGameOver());
      assert.ok(state.hasWon());
      assert.ok(result.includes('escaped'));
    });

    it('should work with keycardReader target as well', () => {
      // Move to security office which has keycardReader
      state.moveTo('securityOffice');
      state.addItem('keycard');
      state.solvePuzzle('disableAlarm');
      
      // This should not work since we're not at the exit
      const result = use(state, 'keycard', 'keycardReader');
      assert.ok(!result.includes('escaped'));
    });

    it('should show already escaped message if puzzle already solved', () => {
      state.addItem('keycard');
      state.solvePuzzle('disableAlarm');
      state.solvePuzzle('escapeBuilding');
      
      const result = use(state, 'keycard', 'exitDoor');
      assert.strictEqual(result, 'You have already escaped!');
    });

    it('should not solve escape puzzle from wrong room', () => {
      state.moveTo('serverRoom');
      state.addItem('keycard');
      state.solvePuzzle('disableAlarm');
      
      // No exit door in server room
      const result = use(state, 'keycard', 'exit-door');
      assert.strictEqual(result, 'You don\'t see a "exit-door" here.');
    });
  });

  describe('wrong item combinations', () => {
    it('should show "doesn\'t work" for wrong item on target', () => {
      state.addItem('coffeeMug');
      const result = use(state, 'coffeeMug', 'panel');
      
      assert.ok(result.includes("doesn't seem to work"));
    });

    it('should show "doesn\'t work" for wrong target with correct item', () => {
      state.addItem('screwdriver');
      const result = use(state, 'screwdriver', 'alarm-panel');
      
      // alarm panel not in server room
      assert.strictEqual(result, 'You don\'t see a "alarm-panel" here.');
    });

    it('should handle wrong item on alarm panel', () => {
      state.moveTo('securityOffice');
      state.addItem('screwdriver');
      const result = use(state, 'screwdriver', 'alarmPanel');
      
      assert.ok(result.includes("doesn't seem to work"));
    });

    it('should handle wrong item on exit door', () => {
      state.moveTo('exit');
      state.addItem('wireCutters');
      const result = use(state, 'wireCutters', 'exitDoor');
      
      assert.ok(result.includes("doesn't seem to work"));
    });
  });

  describe('game state updates', () => {
    it('should track multiple puzzles solved', () => {
      // Solve getKeycard
      state.addItem('screwdriver');
      use(state, 'screwdriver', 'panel');
      
      // Solve disableAlarm
      state.moveTo('securityOffice');
      state.addItem('wireCutters');
      use(state, 'wireCutters', 'alarmPanel');
      
      assert.deepStrictEqual(state.getSolvedPuzzles(), ['getKeycard', 'disableAlarm']);
    });

    it('should set gameOver and won when escaping', () => {
      state.addItem('keycard');
      state.solvePuzzle('disableAlarm');
      state.moveTo('exit');
      
      use(state, 'keycard', 'exitDoor');
      
      assert.ok(state.isGameOver());
      assert.ok(state.hasWon());
    });

    it('should not set gameOver for other puzzles', () => {
      state.addItem('screwdriver');
      use(state, 'screwdriver', 'panel');
      
      assert.ok(!state.isGameOver());
      assert.ok(!state.hasWon());
    });
  });

  describe('full puzzle chain', () => {
    it('should complete full puzzle chain to escape', () => {
      // Step 1: Get keycard
      state.addItem('screwdriver');
      const result1 = use(state, 'screwdriver', 'panel');
      assert.ok(state.hasItem('keycard'));
      assert.ok(state.isPuzzleSolved('getKeycard'));
      
      // Step 2: Disable alarm
      state.moveTo('securityOffice');
      state.addItem('wireCutters');
      const result2 = use(state, 'wireCutters', 'alarmPanel');
      assert.ok(state.isPuzzleSolved('disableAlarm'));
      
      // Step 3: Escape
      state.moveTo('exit');
      const result3 = use(state, 'keycard', 'exitDoor');
      assert.ok(state.isPuzzleSolved('escapeBuilding'));
      assert.ok(state.isGameOver());
      assert.ok(state.hasWon());
    });
  });
});
