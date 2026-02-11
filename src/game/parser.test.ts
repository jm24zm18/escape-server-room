/**
 * Tests for parser module
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { parseInput, getCommandType, ParseResult } from './parser.js';

describe('Parser', () => {
  describe('normalize and tokenize', () => {
    it('handles empty input', () => {
      const result = parseInput('');
      assert.strictEqual(result.success, false);
      assert.ok(result.error);
    });

    it('handles whitespace-only input', () => {
      const result = parseInput('   ');
      assert.strictEqual(result.success, false);
      assert.ok(result.error);
    });

    it('handles null/undefined input', () => {
      const result = parseInput(null as unknown as string);
      assert.strictEqual(result.success, false);
      assert.ok(result.error);
    });

    it('converts to lowercase', () => {
      const result = parseInput('GO NORTH');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'go');
      if (result.command?.type === 'go') {
        assert.strictEqual(result.command.direction, 'north');
      }
    });

    it('trims whitespace', () => {
      const result = parseInput('  go north  ');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'go');
    });
  });

  describe('go command', () => {
    it('parses "go north"', () => {
      const result = parseInput('go north');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'go');
      if (result.command?.type === 'go') {
        assert.strictEqual(result.command.direction, 'north');
      }
    });

    it('parses all directions', () => {
      const directions = ['north', 'south', 'east', 'west', 'up', 'down'];
      for (const dir of directions) {
        const result = parseInput(`go ${dir}`);
        assert.strictEqual(result.success, true, `Failed for direction: ${dir}`);
        assert.strictEqual(result.command?.type, 'go');
        if (result.command?.type === 'go') {
          assert.strictEqual(result.command.direction, dir);
        }
      }
    });

    it('rejects invalid direction', () => {
      const result = parseInput('go sideways');
      assert.strictEqual(result.success, false);
      assert.ok(result.error?.includes('not a valid direction'));
    });

    it('requires direction argument', () => {
      const result = parseInput('go');
      assert.strictEqual(result.success, false);
      assert.ok(result.error?.includes('Go where'));
    });

    it('handles "go to" variation', () => {
      const result = parseInput('go to north');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'go') {
        assert.strictEqual(result.command.direction, 'north');
      }
    });
  });

  describe('direction aliases', () => {
    it('parses "n" as go north', () => {
      const result = parseInput('n');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'go');
      if (result.command?.type === 'go') {
        assert.strictEqual(result.command.direction, 'north');
      }
    });

    it('parses "s" as go south', () => {
      const result = parseInput('s');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'go') {
        assert.strictEqual(result.command.direction, 'south');
      }
    });

    it('parses "e" as go east', () => {
      const result = parseInput('e');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'go') {
        assert.strictEqual(result.command.direction, 'east');
      }
    });

    it('parses "w" as go west', () => {
      const result = parseInput('w');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'go') {
        assert.strictEqual(result.command.direction, 'west');
      }
    });

    it('parses "u" as go up', () => {
      const result = parseInput('u');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'go') {
        assert.strictEqual(result.command.direction, 'up');
      }
    });

    it('parses "d" as go down', () => {
      const result = parseInput('d');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'go') {
        assert.strictEqual(result.command.direction, 'down');
      }
    });
  });

  describe('take command', () => {
    it('parses "take keycard"', () => {
      const result = parseInput('take keycard');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'take');
      if (result.command?.type === 'take') {
        assert.strictEqual(result.command.itemId, 'keycard');
      }
    });

    it('parses "take the keycard" (removes article)', () => {
      const result = parseInput('take the keycard');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'take') {
        assert.strictEqual(result.command.itemId, 'keycard');
      }
    });

    it('parses "take a screwdriver"', () => {
      const result = parseInput('take a screwdriver');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'take') {
        assert.strictEqual(result.command.itemId, 'screwdriver');
      }
    });

    it('parses multi-word items', () => {
      const result = parseInput('take wire cutters');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'take') {
        assert.strictEqual(result.command.itemId, 'wire-cutters');
      }
    });

    it('requires item argument', () => {
      const result = parseInput('take');
      assert.strictEqual(result.success, false);
      assert.ok(result.error?.includes('Take what'));
    });
  });

  describe('drop command', () => {
    it('parses "drop keycard"', () => {
      const result = parseInput('drop keycard');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'drop');
      if (result.command?.type === 'drop') {
        assert.strictEqual(result.command.itemId, 'keycard');
      }
    });

    it('parses "drop the keycard"', () => {
      const result = parseInput('drop the keycard');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'drop') {
        assert.strictEqual(result.command.itemId, 'keycard');
      }
    });

    it('requires item argument', () => {
      const result = parseInput('drop');
      assert.strictEqual(result.success, false);
      assert.ok(result.error?.includes('Drop what'));
    });
  });

  describe('use command', () => {
    it('parses "use keycard"', () => {
      const result = parseInput('use keycard');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'use');
      if (result.command?.type === 'use') {
        assert.strictEqual(result.command.itemId, 'keycard');
        assert.strictEqual(result.command.targetId, undefined);
      }
    });

    it('parses "use screwdriver on panel"', () => {
      const result = parseInput('use screwdriver on panel');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'use') {
        assert.strictEqual(result.command.itemId, 'screwdriver');
        assert.strictEqual(result.command.targetId, 'panel');
      }
    });

    it('parses "use wire cutters on alarm panel"', () => {
      const result = parseInput('use wire cutters on alarm panel');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'use') {
        assert.strictEqual(result.command.itemId, 'wire-cutters');
        assert.strictEqual(result.command.targetId, 'alarm-panel');
      }
    });

    it('parses "use the keycard on the door"', () => {
      const result = parseInput('use the keycard on the door');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'use') {
        assert.strictEqual(result.command.itemId, 'keycard');
        assert.strictEqual(result.command.targetId, 'door');
      }
    });

    it('requires item argument', () => {
      const result = parseInput('use');
      assert.strictEqual(result.success, false);
      assert.ok(result.error?.includes('Use what'));
    });
  });

  describe('look command', () => {
    it('parses "look"', () => {
      const result = parseInput('look');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'look');
    });

    it('parses "l" as look alias', () => {
      const result = parseInput('l');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'look');
    });
  });

  describe('inventory command', () => {
    it('parses "inventory"', () => {
      const result = parseInput('inventory');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'inventory');
    });

    it('parses "i" as inventory alias', () => {
      const result = parseInput('i');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'inventory');
    });

    it('parses "inv" as inventory alias', () => {
      const result = parseInput('inv');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'inventory');
    });
  });

  describe('help command', () => {
    it('parses "help"', () => {
      const result = parseInput('help');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'help');
    });

    it('parses "h" as help alias', () => {
      const result = parseInput('h');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'help');
    });
  });

  describe('quit command', () => {
    it('parses "quit"', () => {
      const result = parseInput('quit');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'quit');
    });

    it('parses "q" as quit alias', () => {
      const result = parseInput('q');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'quit');
    });
  });

  describe('examine command', () => {
    it('parses "examine panel"', () => {
      const result = parseInput('examine panel');
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.command?.type, 'examine');
      if (result.command?.type === 'examine') {
        assert.strictEqual(result.command.targetId, 'panel');
      }
    });

    it('parses "x panel" as examine alias', () => {
      const result = parseInput('x panel');
      assert.strictEqual(result.success, true);
      if (result.command?.type === 'examine') {
        assert.strictEqual(result.command.targetId, 'panel');
      }
    });

    it('requires target argument', () => {
      const result = parseInput('examine');
      assert.strictEqual(result.success, false);
      assert.ok(result.error?.includes('Examine what'));
    });
  });

  describe('unknown commands', () => {
    it('returns error for unknown command', () => {
      const result = parseInput('dance');
      assert.strictEqual(result.success, false);
      assert.ok(result.error?.includes('Unknown command'));
    });

    it('returns error for unknown command with args', () => {
      const result = parseInput('fly north');
      assert.strictEqual(result.success, false);
      assert.ok(result.error?.includes('Unknown command'));
    });
  });

  describe('getCommandType', () => {
    it('returns correct type for go command', () => {
      const type = getCommandType('go north');
      assert.strictEqual(type, 'go');
    });

    it('returns correct type for alias', () => {
      const type = getCommandType('n');
      assert.strictEqual(type, 'go');
    });

    it('returns null for unknown command', () => {
      const type = getCommandType('dance');
      assert.strictEqual(type, null);
    });

    it('returns null for empty input', () => {
      const type = getCommandType('');
      assert.strictEqual(type, null);
    });
  });
});
