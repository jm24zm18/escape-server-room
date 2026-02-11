/**
 * Tests for drop command
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { drop } from './drop.js';
import { take } from './take.js';
import { GameStateManager } from '../game/GameStateManager.js';
import { rooms } from '../data/rooms.js';

describe('drop command', () => {
  let state: GameStateManager;

  beforeEach(() => {
    state = new GameStateManager();
    // Reset room items to initial state
    rooms.serverRoom.items = ['screwdriver', 'panel'];
    rooms.breakRoom.items = ['coffeeMug', 'manual', 'vendingMachine', 'coffeeMachine'];
    rooms.securityOffice.items = ['badge', 'wireCutters', 'alarmPanel', 'keycardReader'];
  });

  describe('drop item from inventory', () => {
    it('should drop screwdriver into server room', () => {
      state.moveTo('serverRoom');
      take(state, 'screwdriver');
      
      const result = drop(state, 'screwdriver');
      
      assert.strictEqual(result, 'Dropped: Screwdriver');
      assert.strictEqual(state.hasItem('screwdriver'), false);
      assert.strictEqual(rooms.serverRoom.items.includes('screwdriver'), true);
    });

    it('should drop item into different room than where picked up', () => {
      state.moveTo('serverRoom');
      take(state, 'screwdriver');
      
      state.moveTo('breakRoom');
      const result = drop(state, 'screwdriver');
      
      assert.strictEqual(result, 'Dropped: Screwdriver');
      assert.strictEqual(state.hasItem('screwdriver'), false);
      assert.strictEqual(rooms.breakRoom.items.includes('screwdriver'), true);
      assert.strictEqual(rooms.serverRoom.items.includes('screwdriver'), false);
    });

    it('should drop multiple items', () => {
      state.moveTo('securityOffice');
      take(state, 'badge');
      take(state, 'wireCutters');
      
      state.moveTo('hallway');
      drop(state, 'badge');
      drop(state, 'wireCutters');
      
      assert.strictEqual(state.getInventory().length, 0);
      assert.strictEqual(rooms.hallway.items.includes('badge'), true);
      assert.strictEqual(rooms.hallway.items.includes('wireCutters'), true);
    });
  });

  describe('drop item not in inventory', () => {
    it('should show message when item not in inventory', () => {
      state.moveTo('serverRoom');
      const result = drop(state, 'keycard');
      
      assert.strictEqual(result, 'You don\'t have a "keycard".');
    });

    it('should show message for item in room but not inventory', () => {
      state.moveTo('serverRoom');
      // screwdriver is in the room but not in inventory
      const result = drop(state, 'screwdriver');
      
      assert.strictEqual(result, 'You don\'t have a "screwdriver".');
    });
  });

  describe('drop keycard (acceptance criterion)', () => {
    it('should drop keycard from inventory into room', () => {
      // Add keycard to inventory directly (simulating having picked it up)
      state.moveTo('serverRoom');
      state.addItem('keycard');
      
      const result = drop(state, 'keycard');
      
      assert.strictEqual(result, 'Dropped: Security Keycard');
      assert.strictEqual(state.hasItem('keycard'), false);
      assert.strictEqual(rooms.serverRoom.items.includes('keycard'), true);
    });
  });

  describe('edge cases', () => {
    it('should return message for empty item name', () => {
      state.moveTo('serverRoom');
      const result = drop(state, '');
      
      assert.strictEqual(result, 'Drop what?');
    });

    it('should be able to take dropped item again', () => {
      state.moveTo('serverRoom');
      take(state, 'screwdriver');
      drop(state, 'screwdriver');
      
      // Now take it again
      const result = take(state, 'screwdriver');
      
      assert.strictEqual(result, 'Taken: Screwdriver');
      assert.strictEqual(state.hasItem('screwdriver'), true);
    });
  });
});
