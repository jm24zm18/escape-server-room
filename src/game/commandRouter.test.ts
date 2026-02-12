/**
 * Tests for commandRouter module
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';
import { 
  commandRouter, 
  routeCommand, 
  getSupportedCommands, 
  isCommandSupported 
} from './commandRouter.js';
import { ParseResult } from './parser.js';
import { GameStateManager } from './GameStateManager.js';

describe('CommandRouter', () => {
  let state: GameStateManager;

  beforeEach(() => {
    state = new GameStateManager();
  });
  describe('commandRouter object', () => {
    it('exports commandRouter object', () => {
      assert.ok(commandRouter);
      assert.strictEqual(typeof commandRouter, 'object');
    });

    it('maps at least 9 commands to handlers', () => {
      const commands = Object.keys(commandRouter);
      assert.ok(commands.length >= 9, `Expected at least 9 commands, got ${commands.length}`);
    });

    it('has look handler', () => {
      assert.ok(commandRouter.look);
      assert.strictEqual(typeof commandRouter.look, 'function');
    });

    it('has go handler', () => {
      assert.ok(commandRouter.go);
      assert.strictEqual(typeof commandRouter.go, 'function');
    });

    it('has take handler', () => {
      assert.ok(commandRouter.take);
      assert.strictEqual(typeof commandRouter.take, 'function');
    });

    it('has drop handler', () => {
      assert.ok(commandRouter.drop);
      assert.strictEqual(typeof commandRouter.drop, 'function');
    });

    it('has use handler', () => {
      assert.ok(commandRouter.use);
      assert.strictEqual(typeof commandRouter.use, 'function');
    });

    it('has inventory handler', () => {
      assert.ok(commandRouter.inventory);
      assert.strictEqual(typeof commandRouter.inventory, 'function');
    });

    it('has help handler', () => {
      assert.ok(commandRouter.help);
      assert.strictEqual(typeof commandRouter.help, 'function');
    });

    it('has quit handler', () => {
      assert.ok(commandRouter.quit);
      assert.strictEqual(typeof commandRouter.quit, 'function');
    });

    it('has examine handler', () => {
      assert.ok(commandRouter.examine);
      assert.strictEqual(typeof commandRouter.examine, 'function');
    });
  });

  describe('routeCommand', () => {
    it('routes look command', () => {
      const parseResult: ParseResult = {
        success: true,
        command: { type: 'look' },
      };
      const result = routeCommand(parseResult, state);
      assert.strictEqual(result.handled, true);
      assert.ok(result.message);
    });

    it('routes go command', () => {
      const parseResult: ParseResult = {
        success: true,
        command: { type: 'go', direction: 'north' },
      };
      const result = routeCommand(parseResult, state);
      assert.strictEqual(result.handled, true);
      assert.ok(result.message);
    });

    it('routes take command', () => {
      const parseResult: ParseResult = {
        success: true,
        command: { type: 'take', itemId: 'keycard' },
      };
      const result = routeCommand(parseResult, state);
      assert.strictEqual(result.handled, true);
      assert.ok(result.message);
    });

    it('routes drop command', () => {
      const parseResult: ParseResult = {
        success: true,
        command: { type: 'drop', itemId: 'keycard' },
      };
      const result = routeCommand(parseResult, state);
      assert.strictEqual(result.handled, true);
      assert.ok(result.message);
    });

    it('routes use command without target', () => {
      const parseResult: ParseResult = {
        success: true,
        command: { type: 'use', itemId: 'keycard' },
      };
      const result = routeCommand(parseResult, state);
      assert.strictEqual(result.handled, true);
      assert.ok(result.message);
    });

    it('routes use command with target', () => {
      state.addItem('screwdriver');
      const parseResult: ParseResult = {
        success: true,
        command: { type: 'use', itemId: 'screwdriver', targetId: 'panel' },
      };
      const result = routeCommand(parseResult, state);
      assert.strictEqual(result.handled, true);
      assert.ok(result.message.includes('panel'));
    });

    it('routes inventory command', () => {
      const parseResult: ParseResult = {
        success: true,
        command: { type: 'inventory' },
      };
      const result = routeCommand(parseResult, state);
      assert.strictEqual(result.handled, true);
      assert.ok(result.message);
    });

    it('routes help command with full help text', () => {
      const parseResult: ParseResult = {
        success: true,
        command: { type: 'help' },
      };
      const result = routeCommand(parseResult, state);
      assert.strictEqual(result.handled, true);
      assert.ok(result.message.includes('AVAILABLE COMMANDS'));
      assert.ok(result.message.includes('look'));
      assert.ok(result.message.includes('go'));
      assert.ok(result.message.includes('take'));
    });

    it('routes quit command', () => {
      const parseResult: ParseResult = {
        success: true,
        command: { type: 'quit' },
      };
      const result = routeCommand(parseResult, state);
      assert.strictEqual(result.handled, true);
      assert.ok(result.message.includes('Goodbye'));
    });

    it('routes examine command', () => {
      const parseResult: ParseResult = {
        success: true,
        command: { type: 'examine', targetId: 'panel' },
      };
      const result = routeCommand(parseResult, state);
      assert.strictEqual(result.handled, true);
      assert.ok(result.message);
    });

    it('handles failed parse result', () => {
      const parseResult: ParseResult = {
        success: false,
        error: 'Unknown command: dance',
      };
      const result = routeCommand(parseResult, state);
      assert.strictEqual(result.handled, false);
      assert.strictEqual(result.message, 'Unknown command: dance');
    });

    it('handles missing command in successful parse', () => {
      const parseResult = {
        success: true,
      } as ParseResult;
      const result = routeCommand(parseResult, state);
      assert.strictEqual(result.handled, false);
      assert.ok(result.message.includes('No command'));
    });
  });

  describe('getSupportedCommands', () => {
    it('returns array of command names', () => {
      const commands = getSupportedCommands();
      assert.ok(Array.isArray(commands));
      assert.ok(commands.length >= 9);
    });

    it('includes all expected commands', () => {
      const commands = getSupportedCommands();
      const expected = ['look', 'go', 'take', 'drop', 'use', 'inventory', 'help', 'quit', 'examine'];
      for (const cmd of expected) {
        assert.ok(commands.includes(cmd), `Missing command: ${cmd}`);
      }
    });
  });

  describe('isCommandSupported', () => {
    it('returns true for supported commands', () => {
      assert.strictEqual(isCommandSupported('look'), true);
      assert.strictEqual(isCommandSupported('go'), true);
      assert.strictEqual(isCommandSupported('take'), true);
      assert.strictEqual(isCommandSupported('help'), true);
    });

    it('returns false for unsupported commands', () => {
      assert.strictEqual(isCommandSupported('dance'), false);
      assert.strictEqual(isCommandSupported('fly'), false);
      assert.strictEqual(isCommandSupported(''), false);
    });
  });
});
