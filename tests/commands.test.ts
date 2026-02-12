import test from 'node:test';
import assert from 'node:assert';
import { GameStateManager } from '../src/game/GameStateManager.js';
import { routeCommand } from '../src/game/commandRouter.js';
import { parseInput } from '../src/game/parser.js';

test('Commands - Look', () => {
  const state = new GameStateManager();
  const result = routeCommand(parseInput('look'), state);
  assert.strictEqual(result.handled, true);
  assert.ok(result.message.includes('Server Room'));
});

test('Commands - Go', () => {
  const state = new GameStateManager();
  // Server room should have an exit to the north (Hallway)
  const result = routeCommand(parseInput('go north'), state);
  assert.strictEqual(result.handled, true);
  assert.ok(result.message.includes('Hallway') || result.message.includes('locked'));
});

test('Commands - Inventory', () => {
  const state = new GameStateManager();
  const result = routeCommand(parseInput('inventory'), state);
  assert.strictEqual(result.handled, true);
  assert.ok(result.message.includes('empty'));
});

test('Commands - Help', () => {
  const state = new GameStateManager();
  const result = routeCommand(parseInput('help'), state);
  assert.strictEqual(result.handled, true);
  assert.ok(result.message.includes('COMMANDS'));
});

test('Commands - Examine', () => {
  const state = new GameStateManager();
  const result = routeCommand(parseInput('examine panel'), state);
  assert.strictEqual(result.handled, true);
  assert.ok(result.message.includes('panel') || result.message.includes('see that here'));
});
