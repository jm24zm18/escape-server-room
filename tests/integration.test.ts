import test from 'node:test';
import assert from 'node:assert';
import { GameStateManager } from '../src/game/GameStateManager.js';
import { routeCommand } from '../src/game/commandRouter.js';
import { parseInput } from '../src/game/parser.js';

test('Integration - Full winning playthrough', () => {
  const state = new GameStateManager();
  
  // 1. Start in Server Room, go to Hallway
  routeCommand(parseInput('go north'), state);
  assert.strictEqual(state.getCurrentRoom(), 'hallway');
  
  // 2. Go to Break Room to find screwdriver
  routeCommand(parseInput('go east'), state);
  assert.strictEqual(state.getCurrentRoom(), 'break-room');
  routeCommand(parseInput('take screwdriver'), state);
  assert.ok(state.getInventory().includes('screwdriver'));
  
  // 3. Go back to Server Room to get keycard
  routeCommand(parseInput('go west'), state);
  routeCommand(parseInput('go south'), state);
  assert.strictEqual(state.getCurrentRoom(), 'server-room');
  routeCommand(parseInput('use screwdriver on panel'), state);
  assert.ok(state.getInventory().includes('keycard'));
  
  // 4. Go to Security Office to find wire cutters
  routeCommand(parseInput('go north'), state);
  routeCommand(parseInput('go west'), state);
  assert.strictEqual(state.getCurrentRoom(), 'security-office');
  routeCommand(parseInput('take wire-cutters'), state);
  
  // 5. Use wire cutters on alarm system
  routeCommand(parseInput('use wire-cutters on alarm'), state);
  assert.ok(state.isPuzzleSolved('disableAlarm'));
  
  // 6. Go to Exit and escape
  routeCommand(parseInput('go east'), state);
  routeCommand(parseInput('go north'), state);
  assert.strictEqual(state.getCurrentRoom(), 'exit');
  routeCommand(parseInput('use keycard on door'), state);
  
  // 7. Check win state
  assert.strictEqual(state.hasWon(), true);
  assert.strictEqual(state.isGameOver(), true);
});
