/**
 * Tests for Story US-014 - Game polish and intro/outro sequences
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { GameStateManager } from '../game/GameStateManager.js';
import { parseInput } from '../game/parser.js';
import { routeCommand } from '../game/commandRouter.js';
import { ASCII_ART } from '../data/asciiArt.js';

describe('Story US-014: Game Polish', () => {
  let stateManager: GameStateManager;

  beforeEach(() => {
    stateManager = new GameStateManager();
  });

  describe('ASCII Art', () => {
    it('should have a TITLE banner', () => {
      assert.ok(ASCII_ART.TITLE);
      assert.ok(ASCII_ART.TITLE.includes('_____'));
    });
  });

  describe('Restart Command', () => {
    it('should be recognized by the parser', () => {
      const result = parseInput('restart');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'restart');
    });

    it('should have an alias "r"', () => {
      const result = parseInput('r');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'restart');
    });

    it('should be routed correctly', () => {
      const parseResult = parseInput('restart');
      const result = routeCommand(parseResult, stateManager);
      assert.strictEqual(result.handled, true);
      assert.strictEqual(result.message, 'Restarting...');
    });

    it('should reset game state completely', () => {
      // Setup dirty state
      stateManager.moveTo('hallway');
      stateManager.addItem('keycard');
      stateManager.solvePuzzle('security-panel');
      stateManager.incrementTurn();
      stateManager.setGameOver(true);

      // Verify state is dirty
      assert.strictEqual(stateManager.getCurrentRoom(), 'hallway');
      assert.strictEqual(stateManager.hasItem('keycard'), true);
      assert.strictEqual(stateManager.isGameOver(), true);

      // Reset
      stateManager.reset();

      // Verify state is clean
      assert.strictEqual(stateManager.getCurrentRoom(), 'serverRoom');
      assert.strictEqual(stateManager.getInventory().length, 0);
      assert.strictEqual(stateManager.getSolvedPuzzles().length, 0);
      assert.strictEqual(stateManager.getTurnCount(), 0);
      assert.strictEqual(stateManager.isGameOver(), false);
    });
  });

  describe('Stats Tracking', () => {
    it('should track turn count', () => {
      stateManager.incrementTurn();
      stateManager.incrementTurn();
      assert.strictEqual(stateManager.getTurnCount(), 2);
    });

    it('should track solved puzzles', () => {
      stateManager.solvePuzzle('p1');
      stateManager.solvePuzzle('p2');
      assert.strictEqual(stateManager.getSolvedPuzzles().length, 2);
      assert.deepStrictEqual(stateManager.getSolvedPuzzles(), ['p1', 'p2']);
    });
  });

  describe('Help Command', () => {
    it('should include restart and quit in help text', () => {
      const result = routeCommand(parseInput('help'), stateManager);
      assert.ok(result.message.includes('restart (r)'));
      assert.ok(result.message.includes('quit (q)'));
    });
  });
});
