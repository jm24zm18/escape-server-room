/**
 * Tests for examine command
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { examine } from './examine.js';
import { GameStateManager } from '../game/GameStateManager.js';

describe('examine command', () => {
  let state: GameStateManager;

  beforeEach(() => {
    state = new GameStateManager();
  });

  describe('examine function', () => {
    it('should export examine function', () => {
      assert.strictEqual(typeof examine, 'function');
    });

    it('should handle empty target', () => {
      const result = examine(state, '');
      assert.strictEqual(result, 'Examine what?');
    });
  });

  describe('examining items in inventory', () => {
    it('should show item description for item in inventory', () => {
      state.addItem('keycard');
      const result = examine(state, 'keycard');
      assert.ok(result.includes('Security Keycard'));
      assert.ok(result.includes('LEVEL 3 ACCESS'));
    });

    it('should show detailed description for manual with clue', () => {
      state.addItem('manual');
      const result = examine(state, 'manual');
      assert.ok(result.includes('Server Room Manual'));
      assert.ok(result.includes('7734'));
      assert.ok(result.includes('wire cutters'));
    });

    it('should show description for screwdriver in inventory', () => {
      state.addItem('screwdriver');
      const result = examine(state, 'screwdriver');
      assert.ok(result.includes('Screwdriver'));
      assert.ok(result.includes('Phillips-head'));
    });

    it('should show description for wire cutters in inventory', () => {
      state.addItem('wireCutters');
      const result = examine(state, 'wireCutters');
      assert.ok(result.includes('Wire Cutters'));
      assert.ok(result.includes('red rubberized handles'));
    });

    it('should show description for badge in inventory', () => {
      state.addItem('badge');
      const result = examine(state, 'badge');
      assert.ok(result.includes('Security Badge'));
      assert.ok(result.includes('J. Morrison'));
    });

    it('should show description for coffee mug in inventory', () => {
      state.addItem('coffeeMug');
      const result = examine(state, 'coffeeMug');
      assert.ok(result.includes('Coffee Mug'));
      assert.ok(result.includes('I VOID WARRANTIES'));
    });
  });

  describe('examining items in current room', () => {
    it('should show description for item in server room', () => {
      // Server room has screwdriver and panel
      const result = examine(state, 'screwdriver');
      assert.ok(result.includes('Screwdriver'));
    });

    it('should show description for panel in server room', () => {
      const result = examine(state, 'panel');
      assert.ok(result.includes('Maintenance Panel'));
      assert.ok(result.includes('screwdriver'));
    });

    it('should show description for items in break room', () => {
      state.moveTo('breakRoom');
      const result = examine(state, 'coffeeMug');
      assert.ok(result.includes('Coffee Mug'));
    });

    it('should show description for vending machine in break room', () => {
      state.moveTo('breakRoom');
      const result = examine(state, 'vendingMachine');
      assert.ok(result.includes('Vending Machine'));
      assert.ok(result.includes('OUT OF ORDER'));
    });

    it('should show description for items in security office', () => {
      state.moveTo('securityOffice');
      const result = examine(state, 'alarmPanel');
      assert.ok(result.includes('Alarm Panel'));
      assert.ok(result.includes('ARMED'));
    });
  });

  describe('examining room features', () => {
    it('should show description for server rack in server room', () => {
      const result = examine(state, 'server-rack');
      assert.ok(result.includes('Server Rack'));
      assert.ok(result.includes('LEDs blink'));
    });

    it('should show clue about alarm code in server rack', () => {
      const result = examine(state, 'server-rack');
      assert.ok(result.includes('7734'));
    });

    it('should show description for cable mess in server room', () => {
      const result = examine(state, 'cable-mess');
      assert.ok(result.includes('Cable Mess'));
      assert.ok(result.includes('ALARM SYS'));
    });

    it('should show description for door panel in server room', () => {
      const result = examine(state, 'door-panel');
      assert.ok(result.includes('Door Panel'));
      assert.ok(result.includes('KEYCARD REQUIRED'));
    });

    it('should show description for vending machine feature in break room', () => {
      state.moveTo('breakRoom');
      const result = examine(state, 'vending-machine');
      assert.ok(result.includes('Vending Machine'));
      assert.ok(result.includes('loose panel'));
    });

    it('should show description for coffee machine feature in break room', () => {
      state.moveTo('breakRoom');
      const result = examine(state, 'coffee-machine');
      assert.ok(result.includes('Coffee Machine'));
      assert.ok(result.includes('DESCALE REQUIRED'));
    });

    it('should show description for monitors in security office', () => {
      state.moveTo('securityOffice');
      const result = examine(state, 'monitors');
      assert.ok(result.includes('Security Monitors'));
      assert.ok(result.includes('NO SIGNAL'));
    });

    it('should show description for alarm panel feature in security office', () => {
      state.moveTo('securityOffice');
      const result = examine(state, 'alarm-panel');
      assert.ok(result.includes('Alarm Panel'));
      assert.ok(result.includes('exposed wires'));
    });
  });

  describe('invalid targets', () => {
    it('should show "do not see that here" for nonexistent item', () => {
      const result = examine(state, 'invalid');
      assert.ok(result.includes("don't see"));
    });

    it('should show "do not see that here" for item not in room or inventory', () => {
      // Try to examine an item that exists but isn't in this room
      const result = examine(state, 'keycard');
      assert.ok(result.includes("don't see"));
    });

    it('should show "do not see that here" for made-up item', () => {
      const result = examine(state, 'banana');
      assert.ok(result.includes("don't see"));
    });

    it('should show friendly message for feature not in current room', () => {
      // Try to examine a feature from wrong room
      const result = examine(state, 'monitors');
      assert.ok(result.includes("don't see"));
    });
  });

  describe('formatting', () => {
    it('should include item name as header', () => {
      state.addItem('keycard');
      const result = examine(state, 'keycard');
      assert.ok(result.includes('=== Security Keycard ==='));
    });

    it('should include item description', () => {
      state.addItem('keycard');
      const result = examine(state, 'keycard');
      assert.ok(result.includes('white plastic keycard'));
    });
  });

  describe('inventory priority over room items', () => {
    it('should show item from inventory even when same item exists in room', () => {
      state.addItem('screwdriver');
      // Screwdriver is also in server room
      const result = examine(state, 'screwdriver');
      assert.ok(result.includes('Screwdriver'));
      // Should work - inventory is checked first
    });
  });

  describe('unknown location handling', () => {
    it('should handle invalid room gracefully', () => {
      state.moveTo('nonexistent-room');
      const result = examine(state, 'screwdriver');
      assert.strictEqual(result, 'You are in an unknown location.');
    });
  });
});
