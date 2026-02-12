import test from 'node:test';
import assert from 'node:assert';
import { GameStateManager } from '../src/game/GameStateManager.js';

test('Game - Win Condition', () => {
  const state = new GameStateManager();
  assert.strictEqual(state.isGameOver(), false);
  assert.strictEqual(state.hasWon(), false);

  state.setGameOver(true);
  assert.strictEqual(state.isGameOver(), true);
  assert.strictEqual(state.hasWon(), true);
});

test('Game - Lose Condition (Bot)', () => {
  const state = new GameStateManager();
  state.setBotLocation('server-room');
  state.setCurrentRoom('server-room');
  
  // In a real game, the engine checks this. 
  // We'll simulate the state being set to game over but not won.
  state.setGameOver(false); 
  
  assert.strictEqual(state.isGameOver(), true);
  assert.strictEqual(state.hasWon(), false);
});

test('Game - Turn Counter', () => {
  const state = new GameStateManager();
  assert.strictEqual(state.getTurnCount(), 0);
  state.incrementTurn();
  assert.strictEqual(state.getTurnCount(), 1);
});
