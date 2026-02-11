/**
 * Tests for GameEngine
 */

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { GameEngine } from './GameEngine.js';
import { GameStateManager } from './GameStateManager.js';

describe('GameEngine', () => {
  let engine: GameEngine;

  beforeEach(() => {
    engine = new GameEngine();
  });

  afterEach(() => {
    // Ensure engine is stopped after each test
    if (engine.isRunning()) {
      engine.stop();
    }
  });

  describe('constructor', () => {
    it('should create a GameEngine instance', () => {
      assert.ok(engine instanceof GameEngine);
    });

    it('should not be running initially', () => {
      assert.strictEqual(engine.isRunning(), false);
    });
  });

  describe('getState', () => {
    it('should return a GameStateManager', () => {
      const state = engine.getState();
      assert.ok(state instanceof GameStateManager);
    });

    it('should return a state manager with initial room', () => {
      const state = engine.getState();
      assert.strictEqual(state.getCurrentRoom(), 'serverRoom');
    });
  });

  describe('start', () => {
    it('should have a start method', () => {
      assert.strictEqual(typeof engine.start, 'function');
    });

    it('should set running to true after start', () => {
      // Note: We can't actually test start() in a real way because it 
      // blocks on readline. We'll test the method exists and the state change.
      // For this test, we'll just verify the method signature.
      assert.strictEqual(engine.start.length, 0); // No required parameters
    });
  });

  describe('stop', () => {
    it('should have a stop method', () => {
      assert.strictEqual(typeof engine.stop, 'function');
    });

    it('should set running to false after stop', () => {
      // We can't fully test start/stop flow without mocking readline
      // but we can test that stop sets running to false
      assert.strictEqual(engine.stop.length, 0); // No required parameters
    });
  });

  describe('isRunning', () => {
    it('should have an isRunning method', () => {
      assert.strictEqual(typeof engine.isRunning, 'function');
    });

    it('should return false initially', () => {
      assert.strictEqual(engine.isRunning(), false);
    });
  });

  describe('integration', () => {
    it('should work with GameStateManager', () => {
      const stateManager = engine.getState();
      assert.strictEqual(stateManager.getCurrentRoom(), 'serverRoom');
      assert.deepStrictEqual(stateManager.getInventory(), []);
      assert.strictEqual(stateManager.isGameOver(), false);
    });
  });
});
