/**
 * Tests for item data validation
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { items, getItem, itemExists, getAllItemIds } from './items.js';
import { Item } from '../types/index.js';

describe('Items Data', () => {
  it('should have at least 6 items', () => {
    const itemCount = Object.keys(items).length;
    assert.ok(itemCount >= 6, `Expected at least 6 items, found ${itemCount}`);
  });

  it('should have all required takeable items', () => {
    const requiredItems = ['screwdriver', 'keycard', 'coffeeMug', 'manual', 'badge', 'wireCutters'];
    for (const itemId of requiredItems) {
      assert.ok(itemId in items, `Missing required item: ${itemId}`);
    }
  });

  it('should have valid structure for each item', () => {
    for (const [id, item] of Object.entries(items)) {
      // Check id matches key
      assert.strictEqual(item.id, id, `Item id ${item.id} doesn't match key ${id}`);
      
      // Check required string fields
      assert.ok(typeof item.name === 'string' && item.name.length > 0, 
        `Item ${id} missing valid name`);
      assert.ok(typeof item.description === 'string' && item.description.length > 0, 
        `Item ${id} missing valid description`);
      
      // Check takeable is boolean
      assert.strictEqual(typeof item.takeable, 'boolean', 
        `Item ${id} takeable should be boolean`);
      
      // Check optional fields if present
      if (item.useWith !== undefined) {
        assert.ok(typeof item.useWith === 'string', 
          `Item ${id} useWith should be string if defined`);
      }
      if (item.usedMessage !== undefined) {
        assert.ok(typeof item.usedMessage === 'string', 
          `Item ${id} usedMessage should be string if defined`);
      }
    }
  });

  it('should mark portable items as takeable', () => {
    const portableItems = ['screwdriver', 'keycard', 'coffeeMug', 'manual', 'badge', 'wireCutters'];
    for (const itemId of portableItems) {
      assert.strictEqual(items[itemId].takeable, true, 
        `${itemId} should be takeable`);
    }
  });

  it('should mark fixed objects as not takeable', () => {
    const fixedItems = ['vendingMachine', 'coffeeMachine', 'alarmPanel', 'keycardReader', 'panel', 'exitDoor'];
    for (const itemId of fixedItems) {
      assert.strictEqual(items[itemId].takeable, false, 
        `${itemId} should not be takeable`);
    }
  });

  it('should have items with useWith defined for puzzle interactions', () => {
    // Screwdriver can be used with panel
    assert.strictEqual(items.screwdriver.useWith, 'panel', 
      'Screwdriver should be usable with panel');
    assert.ok(items.screwdriver.usedMessage, 
      'Screwdriver should have a used message');
    
    // Keycard can be used with exit door
    assert.strictEqual(items.keycard.useWith, 'exitDoor', 
      'Keycard should be usable with exit door');
    
    // Wire cutters can be used with alarm panel
    assert.strictEqual(items.wireCutters.useWith, 'alarmPanel', 
      'Wire cutters should be usable with alarm panel');
  });

  it('should have descriptions that provide gameplay information', () => {
    // Manual should contain clue information
    assert.ok(items.manual.description.includes('7734') || items.manual.description.includes('wire'), 
      'Manual should contain puzzle clue');
    
    // Items should have descriptive text
    for (const [id, item] of Object.entries(items)) {
      assert.ok(item.description.length >= 20, 
        `Item ${id} description should be detailed enough (>= 20 chars)`);
    }
  });
});

describe('Item Helper Functions', () => {
  it('getItem should return item for valid id', () => {
    const item = getItem('screwdriver');
    assert.ok(item);
    assert.strictEqual(item?.id, 'screwdriver');
  });

  it('getItem should return undefined for invalid id', () => {
    const item = getItem('nonexistent');
    assert.strictEqual(item, undefined);
  });

  it('itemExists should return true for valid items', () => {
    assert.strictEqual(itemExists('screwdriver'), true);
    assert.strictEqual(itemExists('keycard'), true);
  });

  it('itemExists should return false for invalid items', () => {
    assert.strictEqual(itemExists('nonexistent'), false);
  });

  it('getAllItemIds should return all item keys', () => {
    const ids = getAllItemIds();
    assert.ok(Array.isArray(ids));
    assert.ok(ids.length >= 6);
    assert.ok(ids.includes('screwdriver'));
    assert.ok(ids.includes('keycard'));
    assert.ok(ids.includes('wireCutters'));
  });
});
