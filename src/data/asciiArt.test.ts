import assert from 'node:assert';
import { test, describe } from 'node:test';
import { ASCII_ART } from './asciiArt.js';
import { rooms } from './rooms.js';

describe('ASCII Art Data', () => {
  test('should export all required art strings', () => {
    assert.ok(ASCII_ART.SERVER_ROOM, 'Server Room art should exist');
    assert.ok(ASCII_ART.EXIT, 'Exit art should exist');
    assert.ok(ASCII_ART.GAME_OVER, 'Game Over art should exist');
    assert.ok(ASCII_ART.VICTORY, 'Victory art should exist');
  });

  test('all art strings should be within 70 characters width', () => {
    for (const [key, art] of Object.entries(ASCII_ART)) {
      const lines = art.split('\n');
      for (let i = 0; i < lines.length; i++) {
        assert.ok(
          lines[i].length <= 70, 
          `Line ${i+1} of ${key} is too wide: ${lines[i].length} chars (max 70)`
        );
      }
    }
  });

  test('rooms should have assigned ASCII art', () => {
    assert.strictEqual(rooms.serverRoom.asciiArt, ASCII_ART.SERVER_ROOM);
    assert.strictEqual(rooms.exit.asciiArt, ASCII_ART.EXIT);
  });
});
