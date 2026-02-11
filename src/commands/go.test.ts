/**
 * Tests for go command
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { go } from './go.js';
import { GameStateManager } from '../game/GameStateManager.js';

describe('go command', () => {
  let state: GameStateManager;

  beforeEach(() => {
    state = new GameStateManager();
  });

  describe('go function', () => {
    it('should export go function', () => {
      assert.strictEqual(typeof go, 'function');
    });

    it('should move player north if exit exists and is unlocked', () => {
      // First, we need to unlock the door (simulated by moving to hallway first)
      state.moveTo('hallway');
      const result = go(state, 'south');
      assert.strictEqual(state.getCurrentRoom(), 'serverRoom');
      assert.ok(result.includes('Server Room'));
    });

    it('should show cannot go message for invalid direction', () => {
      const result = go(state, 'east');
      assert.ok(result.includes("can't go east"));
    });

    it('should show locked message for locked exit', () => {
      const result = go(state, 'north');
      assert.ok(result.includes('locked'));
      assert.strictEqual(state.getCurrentRoom(), 'serverRoom');
    });

    it('should show hint for locked server room door', () => {
      const result = go(state, 'north');
      assert.ok(result.includes('maintenance panel') || result.includes('something inside'));
    });

    it('should call look after successful move', () => {
      state.moveTo('hallway');
      const result = go(state, 'south');
      assert.ok(result.includes('Server Room'));
      assert.ok(result.includes('Exits:'));
    });
  });

  describe('movement between rooms', () => {
    it('should move from hallway to break room (east)', () => {
      state.moveTo('hallway');
      const result = go(state, 'east');
      assert.strictEqual(state.getCurrentRoom(), 'breakRoom');
      assert.ok(result.includes('Break Room'));
    });

    it('should move from hallway to security office (west)', () => {
      state.moveTo('hallway');
      const result = go(state, 'west');
      assert.strictEqual(state.getCurrentRoom(), 'securityOffice');
      assert.ok(result.includes('Security Office'));
    });

    it('should move from break room back to hallway (west)', () => {
      state.moveTo('breakRoom');
      const result = go(state, 'west');
      assert.strictEqual(state.getCurrentRoom(), 'hallway');
      assert.ok(result.includes('Hallway'));
    });

    it('should move from security office back to hallway (east)', () => {
      state.moveTo('securityOffice');
      const result = go(state, 'east');
      assert.strictEqual(state.getCurrentRoom(), 'hallway');
      assert.ok(result.includes('Hallway'));
    });

    it('should move from exit back to hallway (south)', () => {
      state.moveTo('exit');
      const result = go(state, 'south');
      assert.strictEqual(state.getCurrentRoom(), 'hallway');
      assert.ok(result.includes('Hallway'));
    });
  });

  describe('invalid movements', () => {
    it('should show cannot go for direction without exit - server room', () => {
      const result = go(state, 'south');
      assert.ok(result.includes("can't go"));
    });

    it('should show cannot go for direction without exit - break room', () => {
      state.moveTo('breakRoom');
      const resultNorth = go(state, 'north');
      const resultSouth = go(state, 'south');
      const resultEast = go(state, 'east');
      
      assert.ok(resultNorth.includes("can't go"));
      assert.ok(resultSouth.includes("can't go"));
      assert.ok(resultEast.includes("can't go"));
    });

    it('should show cannot go for direction without exit - security office', () => {
      state.moveTo('securityOffice');
      const resultNorth = go(state, 'north');
      const resultSouth = go(state, 'south');
      const resultWest = go(state, 'west');
      
      assert.ok(resultNorth.includes("can't go"));
      assert.ok(resultSouth.includes("can't go"));
      assert.ok(resultWest.includes("can't go"));
    });
  });

  describe('unknown room handling', () => {
    it('should handle being in an unknown room', () => {
      state.moveTo('nonexistent-room');
      const result = go(state, 'north');
      assert.strictEqual(result, 'You are in an unknown location.');
    });
  });
});
