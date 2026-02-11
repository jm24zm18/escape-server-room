/**
 * Tests for look command
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { look } from './look.js';
import { GameStateManager } from '../game/GameStateManager.js';

describe('look command', () => {
  let state: GameStateManager;

  beforeEach(() => {
    state = new GameStateManager();
  });

  describe('look function', () => {
    it('should export look function', () => {
      assert.strictEqual(typeof look, 'function');
    });

    it('should display room name', () => {
      const result = look(state);
      assert.ok(result.includes('Server Room'));
    });

    it('should display room description', () => {
      const result = look(state);
      assert.ok(result.includes('cold, humming server room'));
    });

    it('should list visible items in the room', () => {
      const result = look(state);
      assert.ok(result.includes('You see:'));
      assert.ok(result.includes('Screwdriver') || result.includes('screwdriver'));
      assert.ok(result.includes('Panel') || result.includes('panel'));
    });

    it('should list available exits', () => {
      const result = look(state);
      assert.ok(result.includes('Exits:'));
      assert.ok(result.includes('north'));
    });

    it('should show locked exits as locked', () => {
      const result = look(state);
      assert.ok(result.includes('north (locked)'));
    });

    it('should return unknown location for invalid room', () => {
      state.moveTo('nonexistent-room');
      const result = look(state);
      assert.strictEqual(result, 'You are in an unknown location.');
    });
  });

  describe('look in different rooms', () => {
    it('should display hallway correctly', () => {
      state.moveTo('hallway');
      const result = look(state);
      assert.ok(result.includes('Hallway'));
      assert.ok(result.includes('fluorescent lights'));
      assert.ok(result.includes('Exits:'));
    });

    it('should show nothing notable when room has no items', () => {
      state.moveTo('hallway');
      const result = look(state);
      assert.ok(result.includes('nothing notable'));
    });

    it('should display break room with items', () => {
      state.moveTo('breakRoom');
      const result = look(state);
      assert.ok(result.includes('Break Room'));
      assert.ok(result.includes('You see:'));
    });

    it('should display security office with items', () => {
      state.moveTo('securityOffice');
      const result = look(state);
      assert.ok(result.includes('Security Office'));
      assert.ok(result.includes('You see:'));
    });

    it('should display exit room', () => {
      state.moveTo('exit');
      const result = look(state);
      assert.ok(result.includes('Building Exit'));
      assert.ok(result.includes('keycard'));
    });
  });

  describe('ASCII art', () => {
    it('should include ASCII art for server room', () => {
      const result = look(state);
      assert.ok(result.includes('SERVER RACK'));
    });

    it('should include ASCII art for hallway', () => {
      state.moveTo('hallway');
      const result = look(state);
      assert.ok(result.includes('DOOR'));
    });

    it('should include ASCII art for exit', () => {
      state.moveTo('exit');
      const result = look(state);
      assert.ok(result.includes('EXIT'));
    });
  });
});
