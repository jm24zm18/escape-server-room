/**
 * Tests for take command
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { take } from './take.js';
import { GameStateManager } from '../game/GameStateManager.js';
import { rooms } from '../data/rooms.js';

describe('take command', () => {
  let state: GameStateManager;

  beforeEach(() => {
    state = new GameStateManager();
    // Reset room items to initial state
    rooms.serverRoom.items = ['screwdriver', 'panel'];
    rooms.breakRoom.items = ['coffeeMug', 'manual', 'vendingMachine', 'coffeeMachine'];
    rooms.securityOffice.items = ['badge', 'wireCutters', 'alarmPanel', 'keycardReader'];
  });

  describe('take valid takeable item', () => {
    it('should take screwdriver from server room', () => {
      state.moveTo('serverRoom');
      const result = take(state, 'screwdriver');
      
      assert.strictEqual(result, 'Taken: Screwdriver');
      assert.strictEqual(state.hasItem('screwdriver'), true);
      assert.strictEqual(rooms.serverRoom.items.includes('screwdriver'), false);
    });

    it('should take coffeeMug from break room', () => {
      state.moveTo('breakRoom');
      const result = take(state, 'coffeeMug');
      
      assert.strictEqual(result, 'Taken: Coffee Mug');
      assert.strictEqual(state.hasItem('coffeeMug'), true);
      assert.strictEqual(rooms.breakRoom.items.includes('coffeeMug'), false);
    });

    it('should take wire cutters from security office', () => {
      state.moveTo('securityOffice');
      const result = take(state, 'wireCutters');
      
      assert.strictEqual(result, 'Taken: Wire Cutters');
      assert.strictEqual(state.hasItem('wireCutters'), true);
      assert.strictEqual(rooms.securityOffice.items.includes('wireCutters'), false);
    });

    it('should take keycard from room and move to inventory', () => {
      // Add keycard to server room for this test
      rooms.serverRoom.items.push('keycard');
      state.moveTo('serverRoom');
      const result = take(state, 'keycard');
      
      assert.strictEqual(result, 'Taken: Security Keycard');
      assert.strictEqual(state.hasItem('keycard'), true);
      assert.strictEqual(rooms.serverRoom.items.includes('keycard'), false);
    });
  });

  describe('take non-existent item', () => {
    it('should show message when item not in room', () => {
      state.moveTo('serverRoom');
      const result = take(state, 'keycard');
      
      assert.strictEqual(result, 'You don\'t see a "keycard" here.');
      assert.strictEqual(state.hasItem('keycard'), false);
    });

    it('should show message for made-up item', () => {
      state.moveTo('serverRoom');
      const result = take(state, 'magic-wand');
      
      assert.strictEqual(result, 'You don\'t see a "magic wand" here.');
    });
  });

  describe('take fixed item', () => {
    it('should show cannot take message for panel', () => {
      state.moveTo('serverRoom');
      const result = take(state, 'panel');
      
      assert.strictEqual(result, 'You can\'t take the maintenance panel.');
      assert.strictEqual(state.hasItem('panel'), false);
      assert.strictEqual(rooms.serverRoom.items.includes('panel'), true);
    });

    it('should show cannot take message for vending machine', () => {
      state.moveTo('breakRoom');
      const result = take(state, 'vendingMachine');
      
      assert.strictEqual(result, 'You can\'t take the vending machine.');
      assert.strictEqual(state.hasItem('vendingMachine'), false);
    });

    it('should show cannot take message for alarm panel', () => {
      state.moveTo('securityOffice');
      const result = take(state, 'alarmPanel');
      
      assert.strictEqual(result, 'You can\'t take the alarm panel.');
    });
  });

  describe('edge cases', () => {
    it('should return message for empty item name', () => {
      state.moveTo('serverRoom');
      const result = take(state, '');
      
      assert.strictEqual(result, 'Take what?');
    });

    it('should not duplicate item in inventory if taken twice', () => {
      state.moveTo('serverRoom');
      take(state, 'screwdriver');
      
      // Try to take again (item no longer in room)
      const result = take(state, 'screwdriver');
      assert.strictEqual(result, 'You don\'t see a "screwdriver" here.');
      
      // Should still only have one
      const inv = state.getInventory();
      const screwdriverCount = inv.filter(i => i === 'screwdriver').length;
      assert.strictEqual(screwdriverCount, 1);
    });
  });
});
