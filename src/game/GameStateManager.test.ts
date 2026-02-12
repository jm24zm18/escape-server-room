/**
 * Tests for GameStateManager
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { GameStateManager } from './GameStateManager.js';

describe('GameStateManager', () => {
  let manager: GameStateManager;

  beforeEach(() => {
    manager = new GameStateManager();
  });

  describe('initial state', () => {
    it('should start in serverRoom', () => {
      assert.strictEqual(manager.getCurrentRoom(), 'serverRoom');
    });

    it('should start with empty inventory', () => {
      assert.deepStrictEqual(manager.getInventory(), []);
    });

    it('should start with no solved puzzles', () => {
      assert.deepStrictEqual(manager.getSolvedPuzzles(), []);
    });

    it('should not be game over', () => {
      assert.ok(!manager.isGameOver());
    });

    it('should not have won', () => {
      assert.ok(!manager.hasWon());
    });
  });

  describe('getCurrentRoom', () => {
    it('should return current room ID', () => {
      assert.strictEqual(manager.getCurrentRoom(), 'serverRoom');
    });
  });

  describe('moveTo', () => {
    it('should update current room', () => {
      manager.moveTo('hallway');
      assert.strictEqual(manager.getCurrentRoom(), 'hallway');
    });

    it('should allow multiple moves', () => {
      manager.moveTo('hallway');
      manager.moveTo('breakRoom');
      assert.strictEqual(manager.getCurrentRoom(), 'breakRoom');
    });
  });

  describe('addItem', () => {
    it('should add item to inventory', () => {
      manager.addItem('screwdriver');
      assert.ok(manager.hasItem('screwdriver'));
    });

    it('should not duplicate items', () => {
      manager.addItem('screwdriver');
      manager.addItem('screwdriver');
      assert.strictEqual(manager.getInventory().length, 1);
    });

    it('should allow multiple different items', () => {
      manager.addItem('screwdriver');
      manager.addItem('keycard');
      manager.addItem('wireCutters');
      assert.strictEqual(manager.getInventory().length, 3);
    });
  });

  describe('removeItem', () => {
    it('should remove item from inventory', () => {
      manager.addItem('screwdriver');
      const removed = manager.removeItem('screwdriver');
      assert.ok(removed);
      assert.ok(!manager.hasItem('screwdriver'));
    });

    it('should return false if item not in inventory', () => {
      const removed = manager.removeItem('nonexistent');
      assert.ok(!removed);
    });
  });

  describe('hasItem', () => {
    it('should return true if item in inventory', () => {
      manager.addItem('keycard');
      assert.ok(manager.hasItem('keycard'));
    });

    it('should return false if item not in inventory', () => {
      assert.ok(!manager.hasItem('keycard'));
    });
  });

  describe('getInventory', () => {
    it('should return copy of inventory', () => {
      manager.addItem('screwdriver');
      const inv = manager.getInventory();
      inv.push('fake');
      assert.strictEqual(manager.getInventory().length, 1);
    });
  });

  describe('solvePuzzle', () => {
    it('should add puzzle to solved list', () => {
      manager.solvePuzzle('getKeycard');
      assert.ok(manager.isPuzzleSolved('getKeycard'));
    });

    it('should not duplicate solved puzzles', () => {
      manager.solvePuzzle('getKeycard');
      manager.solvePuzzle('getKeycard');
      assert.strictEqual(manager.getSolvedPuzzles().length, 1);
    });

    it('should allow multiple puzzles solved', () => {
      manager.solvePuzzle('getKeycard');
      manager.solvePuzzle('disableAlarm');
      assert.strictEqual(manager.getSolvedPuzzles().length, 2);
    });
  });

  describe('isPuzzleSolved', () => {
    it('should return true if puzzle solved', () => {
      manager.solvePuzzle('disableAlarm');
      assert.ok(manager.isPuzzleSolved('disableAlarm'));
    });

    it('should return false if puzzle not solved', () => {
      assert.ok(!manager.isPuzzleSolved('disableAlarm'));
    });
  });

  describe('getSolvedPuzzles', () => {
    it('should return copy of solved puzzles', () => {
      manager.solvePuzzle('getKeycard');
      const solved = manager.getSolvedPuzzles();
      solved.push('fake');
      assert.strictEqual(manager.getSolvedPuzzles().length, 1);
    });
  });

  describe('setGameOver', () => {
    it('should set game over without winning', () => {
      manager.setGameOver(false);
      assert.ok(manager.isGameOver());
      assert.ok(!manager.hasWon());
    });

    it('should set game over with winning', () => {
      manager.setGameOver(true);
      assert.ok(manager.isGameOver());
      assert.ok(manager.hasWon());
    });
  });

  describe('isGameOver', () => {
    it('should return false initially', () => {
      assert.ok(!manager.isGameOver());
    });

    it('should return true after setGameOver', () => {
      manager.setGameOver();
      assert.ok(manager.isGameOver());
    });
  });

  describe('hasWon', () => {
    it('should return false initially', () => {
      assert.ok(!manager.hasWon());
    });

    it('should return true after winning', () => {
      manager.setGameOver(true);
      assert.ok(manager.hasWon());
    });
  });

  describe('getState', () => {
    it('should return current state', () => {
      manager.addItem('screwdriver');
      manager.solvePuzzle('getKeycard');
      const state = manager.getState();
      assert.strictEqual(state.currentRoom, 'serverRoom');
      assert.deepStrictEqual(state.inventory, ['screwdriver']);
      assert.deepStrictEqual(state.puzzlesSolved, ['getKeycard']);
      assert.ok(!state.gameOver);
      assert.ok(!state.won);
    });
  });

  describe('setState', () => {
    it('should restore previous state', () => {
      const savedState = {
        currentRoom: 'hallway',
        inventory: ['keycard', 'wireCutters'],
        puzzlesSolved: ['getKeycard', 'disableAlarm'],
        gameOver: false,
        won: false,
        turnCount: 5
      };
      manager.setState(savedState);
      assert.strictEqual(manager.getCurrentRoom(), 'hallway');
      assert.strictEqual(manager.getInventory().length, 2);
      assert.strictEqual(manager.getSolvedPuzzles().length, 2);
    });
  });

  describe('reset', () => {
    it('should reset to initial state', () => {
      manager.moveTo('hallway');
      manager.addItem('screwdriver');
      manager.solvePuzzle('getKeycard');
      manager.setGameOver(true);

      manager.reset();

      assert.strictEqual(manager.getCurrentRoom(), 'serverRoom');
      assert.deepStrictEqual(manager.getInventory(), []);
      assert.deepStrictEqual(manager.getSolvedPuzzles(), []);
      assert.ok(!manager.isGameOver());
      assert.ok(!manager.hasWon());
    });
  });
});
