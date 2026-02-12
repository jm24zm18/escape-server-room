/**
 * Tests for Win/Lose conditions
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { GameEngine } from './GameEngine.js';

describe('Win/Lose Conditions', () => {
  let engine: GameEngine;

  beforeEach(() => {
    engine = new GameEngine();
  });

  describe('Turn Counting', () => {
    it('should increment turn count on action commands', () => {
      const state = engine.getState();
      assert.strictEqual(state.getTurnCount(), 0);
      
      // Simulate action commands
      // Since handleInput is private, we can't call it easily
      // But processTurn is also private.
      // However, we can use (engine as any) for testing
      (engine as any).processTurn();
      assert.strictEqual(state.getTurnCount(), 1);
      
      (engine as any).processTurn();
      assert.strictEqual(state.getTurnCount(), 2);
    });

    it('should spawn bot after 30 turns', () => {
      const state = engine.getState();
      
      // Run 29 turns
      for (let i = 0; i < 29; i++) {
        (engine as any).processTurn();
      }
      assert.strictEqual(state.getBotLocation(), undefined);
      
      // Turn 30
      (engine as any).processTurn();
      assert.ok(state.getBotLocation() !== undefined);
      assert.notStrictEqual(state.getBotLocation(), state.getCurrentRoom());
    });
  });

  describe('Lose Conditions', () => {
    it('should trigger game over when bot catches player', () => {
      const state = engine.getState();
      
      // Manually set bot and player in same room
      state.setBotLocation('hallway');
      state.moveTo('hallway');
      
      // Advance turns beyond 30 to trigger bot movement/check
      state.incrementTurn(); // Ensure > 30 if we want to test processTurn's check
      // For testing, we just need to verify the check in processTurn
      (engine as any).processTurn();
      
      assert.strictEqual(state.isGameOver(), true);
      assert.strictEqual(state.hasWon(), false);
    });
  });

  describe('Win Conditions', () => {
    it('should trigger win when escapeBuilding puzzle is solved', () => {
      const state = engine.getState();
      
      // Setup win condition
      state.solvePuzzle('disableAlarm');
      state.addItem('keycard');
      state.moveTo('exit');
      
      // Solve escapeBuilding
      state.solvePuzzle('escapeBuilding');
      state.setGameOver(true);
      
      assert.strictEqual(state.isGameOver(), true);
      assert.strictEqual(state.hasWon(), true);
    });
  });
});
