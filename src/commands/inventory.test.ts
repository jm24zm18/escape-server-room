/**
 * Tests for inventory command
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { inventory } from './inventory.js';
import { take } from './take.js';
import { drop } from './drop.js';
import { GameStateManager } from '../game/GameStateManager.js';
import { rooms } from '../data/rooms.js';

describe('inventory command', () => {
  let state: GameStateManager;

  beforeEach(() => {
    state = new GameStateManager();
    // Reset room items to initial state
    rooms.serverRoom.items = ['screwdriver', 'panel'];
    rooms.breakRoom.items = ['coffeeMug', 'manual', 'vendingMachine', 'coffeeMachine'];
    rooms.securityOffice.items = ['badge', 'wireCutters', 'alarmPanel', 'keycardReader'];
  });

  describe('empty inventory', () => {
    it('should show empty message when no items', () => {
      const result = inventory(state);
      
      assert.strictEqual(result, 'You are not carrying anything.');
    });

    it('should show empty message after dropping all items', () => {
      state.moveTo('serverRoom');
      take(state, 'screwdriver');
      drop(state, 'screwdriver');
      
      const result = inventory(state);
      
      assert.strictEqual(result, 'You are not carrying anything.');
    });
  });

  describe('inventory with items', () => {
    it('should show single item', () => {
      state.moveTo('serverRoom');
      take(state, 'screwdriver');
      
      const result = inventory(state);
      
      assert.ok(result.includes('You are carrying:'));
      assert.ok(result.includes('Screwdriver'));
      assert.ok(result.includes('Phillips-head screwdriver'));
    });

    it('should show multiple items', () => {
      state.moveTo('securityOffice');
      take(state, 'badge');
      take(state, 'wireCutters');
      
      const result = inventory(state);
      
      assert.ok(result.includes('You are carrying:'));
      assert.ok(result.includes('Security Badge'));
      assert.ok(result.includes('Wire Cutters'));
    });

    it('should show all items collected from multiple rooms', () => {
      state.moveTo('serverRoom');
      take(state, 'screwdriver');
      
      state.moveTo('breakRoom');
      take(state, 'coffeeMug');
      take(state, 'manual');
      
      state.moveTo('securityOffice');
      take(state, 'wireCutters');
      
      const result = inventory(state);
      
      assert.ok(result.includes('Screwdriver'));
      assert.ok(result.includes('Coffee Mug'));
      assert.ok(result.includes('Server Room Manual'));
      assert.ok(result.includes('Wire Cutters'));
    });

    it('should show item descriptions', () => {
      state.moveTo('breakRoom');
      take(state, 'manual');
      
      const result = inventory(state);
      
      assert.ok(result.includes('Emergency Procedures'));
    });
  });

  describe('formatting', () => {
    it('should format items with bullet points', () => {
      state.moveTo('serverRoom');
      take(state, 'screwdriver');
      
      const result = inventory(state);
      
      assert.ok(result.includes('  - '));
    });

    it('should show name and description separated by colon', () => {
      state.moveTo('serverRoom');
      take(state, 'screwdriver');
      
      const result = inventory(state);
      
      // Format is: "  - Name: Description"
      assert.ok(result.includes('Screwdriver:'));
    });
  });
});
