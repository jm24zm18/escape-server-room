import test from 'node:test';
import assert from 'node:assert';
import { parseInput } from '../src/game/parser.js';

test('Parser - Single word commands', () => {
  const lookResult = parseInput('look');
  assert.strictEqual(lookResult.success, true);
  assert.strictEqual(lookResult.command?.type, 'look');

  const invResult = parseInput('inventory');
  assert.strictEqual(invResult.success, true);
  assert.strictEqual(invResult.command?.type, 'inventory');

  const helpResult = parseInput('help');
  assert.strictEqual(helpResult.success, true);
  assert.strictEqual(helpResult.command?.type, 'help');
});

test('Parser - Aliases', () => {
  const lResult = parseInput('l');
  assert.strictEqual(lResult.success, true);
  assert.strictEqual(lResult.command?.type, 'look');

  const iResult = parseInput('i');
  assert.strictEqual(iResult.success, true);
  assert.strictEqual(iResult.command?.type, 'inventory');

  const nResult = parseInput('n');
  assert.strictEqual(nResult.success, true);
  assert.strictEqual(nResult.command?.type, 'go');
  assert.strictEqual((nResult.command as any).direction, 'north');
});

test('Parser - Direction commands', () => {
  const goNorth = parseInput('go north');
  assert.strictEqual(goNorth.success, true);
  assert.strictEqual(goNorth.command?.type, 'go');
  assert.strictEqual((goNorth.command as any).direction, 'north');

  const goToSouth = parseInput('go to south');
  assert.strictEqual(goToSouth.success, true);
  assert.strictEqual(goToSouth.command?.type, 'go');
  assert.strictEqual((goToSouth.command as any).direction, 'south');

  const invalidDir = parseInput('go nowhere');
  assert.strictEqual(invalidDir.success, false);
});

test('Parser - Item interactions', () => {
  const takeKey = parseInput('take keycard');
  assert.strictEqual(takeKey.success, true);
  assert.strictEqual(takeKey.command?.type, 'take');
  assert.strictEqual((takeKey.command as any).itemId, 'keycard');

  const takeTheKey = parseInput('take the keycard');
  assert.strictEqual(takeTheKey.success, true);
  assert.strictEqual((takeTheKey.command as any).itemId, 'keycard');

  const useKeyOnDoor = parseInput('use keycard on door');
  assert.strictEqual(useKeyOnDoor.success, true);
  assert.strictEqual(useKeyOnDoor.command?.type, 'use');
  assert.strictEqual((useKeyOnDoor.command as any).itemId, 'keycard');
  assert.strictEqual((useKeyOnDoor.command as any).targetId, 'door');
});

test('Parser - Edge cases', () => {
  assert.strictEqual(parseInput('').success, false);
  assert.strictEqual(parseInput('   ').success, false);
  assert.strictEqual(parseInput('blahblah').success, false);
});
