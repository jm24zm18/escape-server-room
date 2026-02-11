/**
 * Tests for puzzle data
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { puzzles, getPuzzle, puzzleExists, getAllPuzzleIds, canSolvePuzzle } from './puzzles.js';

describe('Puzzles Data', () => {
  describe('puzzles object', () => {
    it('should have at least 3 puzzles', () => {
      const puzzleCount = Object.keys(puzzles).length;
      assert.ok(puzzleCount >= 3, `Expected at least 3 puzzles, got ${puzzleCount}`);
    });

    it('should have getKeycard puzzle', () => {
      assert.ok(puzzles.getKeycard, 'getKeycard puzzle should exist');
    });

    it('should have disableAlarm puzzle', () => {
      assert.ok(puzzles.disableAlarm, 'disableAlarm puzzle should exist');
    });

    it('should have escapeBuilding puzzle', () => {
      assert.ok(puzzles.escapeBuilding, 'escapeBuilding puzzle should exist');
    });
  });

  describe('puzzle structure', () => {
    it('should have required properties', () => {
      for (const [id, puzzle] of Object.entries(puzzles)) {
        assert.ok(puzzle.id, `Puzzle ${id} should have id`);
        assert.ok(puzzle.name, `Puzzle ${id} should have name`);
        assert.ok(puzzle.description, `Puzzle ${id} should have description`);
        assert.strictEqual(typeof puzzle.solved, 'boolean', `Puzzle ${id} solved should be boolean`);
        assert.ok(Array.isArray(puzzle.requiredItems), `Puzzle ${id} requiredItems should be array`);
        assert.ok(puzzle.solveMessage, `Puzzle ${id} should have solveMessage`);
      }
    });

    it('should have requiredItems for each puzzle', () => {
      for (const [id, puzzle] of Object.entries(puzzles)) {
        assert.ok(puzzle.requiredItems.length > 0, `Puzzle ${id} should have at least one required item`);
      }
    });

    it('getKeycard should require screwdriver', () => {
      assert.ok(puzzles.getKeycard.requiredItems.includes('screwdriver'));
    });

    it('disableAlarm should require wire cutters', () => {
      assert.ok(puzzles.disableAlarm.requiredItems.includes('wireCutters'));
    });

    it('escapeBuilding should require keycard', () => {
      assert.ok(puzzles.escapeBuilding.requiredItems.includes('keycard'));
    });

    it('escapeBuilding should depend on disableAlarm', () => {
      assert.ok(puzzles.escapeBuilding.dependsOn?.includes('disableAlarm'));
    });
  });

  describe('getPuzzle', () => {
    it('should return puzzle for valid ID', () => {
      const puzzle = getPuzzle('getKeycard');
      assert.ok(puzzle);
      assert.strictEqual(puzzle?.id, 'getKeycard');
    });

    it('should return undefined for invalid ID', () => {
      const puzzle = getPuzzle('nonexistent');
      assert.strictEqual(puzzle, undefined);
    });
  });

  describe('puzzleExists', () => {
    it('should return true for existing puzzle', () => {
      assert.ok(puzzleExists('getKeycard'));
      assert.ok(puzzleExists('disableAlarm'));
      assert.ok(puzzleExists('escapeBuilding'));
    });

    it('should return false for non-existing puzzle', () => {
      assert.ok(!puzzleExists('fakePuzzle'));
    });
  });

  describe('getAllPuzzleIds', () => {
    it('should return array of puzzle IDs', () => {
      const ids = getAllPuzzleIds();
      assert.ok(Array.isArray(ids));
      assert.ok(ids.includes('getKeycard'));
      assert.ok(ids.includes('disableAlarm'));
      assert.ok(ids.includes('escapeBuilding'));
    });
  });

  describe('canSolvePuzzle', () => {
    it('should return false when missing required items', () => {
      const canSolve = canSolvePuzzle('getKeycard', [], []);
      assert.ok(!canSolve);
    });

    it('should return true when has required items', () => {
      const canSolve = canSolvePuzzle('getKeycard', ['screwdriver'], []);
      assert.ok(canSolve);
    });

    it('should return false when missing dependencies', () => {
      const canSolve = canSolvePuzzle('escapeBuilding', ['keycard'], []);
      assert.ok(!canSolve, 'Should not be able to solve escapeBuilding without disableAlarm solved');
    });

    it('should return true when has required items and dependencies met', () => {
      const canSolve = canSolvePuzzle('escapeBuilding', ['keycard'], ['disableAlarm']);
      assert.ok(canSolve);
    });

    it('should return false for non-existent puzzle', () => {
      const canSolve = canSolvePuzzle('fakePuzzle', ['item'], []);
      assert.ok(!canSolve);
    });
  });
});
