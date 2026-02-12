import { describe, it } from 'node:test';
import assert from 'node:assert';
import type {
  Room,
  Item,
  GameState,
  Puzzle,
  Direction,
  CommandType,
  CommandPayload,
} from './index.js';

describe('Core Game Types', () => {
  describe('Direction type', () => {
    it('should accept cardinal directions and up/down', () => {
      const directions: Direction[] = ['north', 'south', 'east', 'west', 'up', 'down'];
      assert.strictEqual(directions.length, 6);
    });
  });

  describe('Room interface', () => {
    it('should create a valid Room object', () => {
      const room: Room = {
        id: 'server-room',
        name: 'Server Room',
        description: 'A cold room filled with humming servers.',
        exits: new Map([['north', 'hallway']]),
        items: ['keycard'],
        asciiArt: '=== SERVER ROOM ===',
      };
      assert.strictEqual(room.id, 'server-room');
      assert.strictEqual(room.name, 'Server Room');
      assert.strictEqual(room.items.length, 1);
      assert.strictEqual(room.exits.get('north'), 'hallway');
    });

    it('should allow Room without optional asciiArt', () => {
      const room: Room = {
        id: 'hallway',
        name: 'Hallway',
        description: 'A dimly lit corridor.',
        exits: new Map(),
        items: [],
      };
      assert.strictEqual(room.asciiArt, undefined);
    });

    it('should allow Room with lockedExits property', () => {
      const room: Room = {
        id: 'locked-room',
        name: 'Locked Room',
        description: 'A room with locked doors.',
        exits: new Map([['north', 'hallway'], ['east', 'exit']]),
        items: [],
        lockedExits: ['north', 'east'],
      };
      assert.ok(room.lockedExits);
      assert.strictEqual(room.lockedExits?.length, 2);
      assert.ok(room.lockedExits?.includes('north'));
      assert.ok(room.lockedExits?.includes('east'));
    });

    it('should allow Room without optional lockedExits', () => {
      const room: Room = {
        id: 'open-room',
        name: 'Open Room',
        description: 'A room with no locked doors.',
        exits: new Map(),
        items: [],
      };
      assert.strictEqual(room.lockedExits, undefined);
    });
  });

  describe('Item interface', () => {
    it('should create a valid Item object', () => {
      const item: Item = {
        id: 'keycard',
        name: 'Security Keycard',
        description: 'A plastic keycard with a magnetic strip.',
        takeable: true,
        useWith: 'security-door',
        usedMessage: 'The keycard beeps and the door unlocks.',
      };
      assert.strictEqual(item.id, 'keycard');
      assert.strictEqual(item.takeable, true);
    });

    it('should allow Item without optional fields', () => {
      const item: Item = {
        id: 'poster',
        name: 'Motivational Poster',
        description: 'A poster that says "TEAMWORK MAKES THE DREAM WORK".',
        takeable: false,
      };
      assert.strictEqual(item.useWith, undefined);
      assert.strictEqual(item.usedMessage, undefined);
    });
  });

  describe('Puzzle interface', () => {
    it('should create a valid Puzzle object', () => {
      const puzzle: Puzzle = {
        id: 'unlock-door',
        name: 'Unlock Door',
        description: 'Use keycard to unlock the door',
        solved: false,
        requiredItems: ['keycard'],
        solveMessage: 'The door clicks open!',
      };
      assert.strictEqual(puzzle.id, 'unlock-door');
      assert.strictEqual(puzzle.solved, false);
      assert.strictEqual(puzzle.requiredItems.length, 1);
    });

    it('should allow Puzzle without optional dependsOn', () => {
      const puzzle: Puzzle = {
        id: 'simple-switch',
        name: 'Flip Switch',
        description: 'Flip the switch',
        solved: false,
        requiredItems: [],
        solveMessage: 'You flip the switch.',
      };
      assert.strictEqual(puzzle.dependsOn, undefined);
    });

    it('should allow Puzzle with dependencies', () => {
      const puzzle: Puzzle = {
        id: 'escape',
        name: 'Escape',
        description: 'Escape the building',
        solved: false,
        requiredItems: ['keycard'],
        dependsOn: ['disableAlarm'],
        solveMessage: 'You escape!',
      };
      assert.ok(puzzle.dependsOn?.includes('disableAlarm'));
    });
  });

  describe('GameState interface', () => {
    it('should create a valid GameState object', () => {
      const state: GameState = {
        currentRoom: 'server-room',
        inventory: [],
        puzzlesSolved: [],
        gameOver: false,
        won: false,
        turnCount: 0
      };
      assert.strictEqual(state.currentRoom, 'server-room');
      assert.strictEqual(state.gameOver, false);
    });

    it('should track inventory and solved puzzles', () => {
      const state: GameState = {
        currentRoom: 'exit',
        inventory: ['keycard', 'flashlight'],
        puzzlesSolved: ['unlock-door', 'disable-alarm'],
        gameOver: true,
        won: true,
        turnCount: 42
      };
      assert.strictEqual(state.inventory.length, 2);
      assert.strictEqual(state.puzzlesSolved.length, 2);
      assert.strictEqual(state.won, true);
    });
  });

  describe('CommandType type', () => {
    it('should accept all valid command types', () => {
      const commands: CommandType[] = [
        'look',
        'go',
        'take',
        'drop',
        'use',
        'inventory',
        'help',
        'quit',
        'examine',
      ];
      assert.strictEqual(commands.length, 9);
    });
  });

  describe('CommandPayload union type', () => {
    it('should accept look command', () => {
      const cmd: CommandPayload = { type: 'look' };
      assert.strictEqual(cmd.type, 'look');
    });

    it('should accept go command with direction', () => {
      const cmd: CommandPayload = { type: 'go', direction: 'north' };
      assert.deepStrictEqual(cmd, { type: 'go', direction: 'north' });
    });

    it('should accept take command with itemId', () => {
      const cmd: CommandPayload = { type: 'take', itemId: 'keycard' };
      assert.strictEqual(cmd.type, 'take');
    });

    it('should accept drop command with itemId', () => {
      const cmd: CommandPayload = { type: 'drop', itemId: 'keycard' };
      assert.strictEqual(cmd.type, 'drop');
    });

    it('should accept use command with optional targetId', () => {
      const cmd: CommandPayload = { type: 'use', itemId: 'keycard', targetId: 'door' };
      assert.strictEqual(cmd.targetId, 'door');
    });

    it('should accept use command without targetId', () => {
      const cmd: CommandPayload = { type: 'use', itemId: 'flashlight' };
      assert.strictEqual(cmd.type, 'use');
    });

    it('should accept inventory command', () => {
      const cmd: CommandPayload = { type: 'inventory' };
      assert.strictEqual(cmd.type, 'inventory');
    });

    it('should accept help command', () => {
      const cmd: CommandPayload = { type: 'help' };
      assert.strictEqual(cmd.type, 'help');
    });

    it('should accept quit command', () => {
      const cmd: CommandPayload = { type: 'quit' };
      assert.strictEqual(cmd.type, 'quit');
    });

    it('should accept examine command with targetId', () => {
      const cmd: CommandPayload = { type: 'examine', targetId: 'server' };
      assert.strictEqual(cmd.type, 'examine');
    });
  });
});
