/**
 * Command router for Escape the Server Room
 * Maps parsed commands to their handler functions
 */

import { CommandPayload } from '../types/index.js';
import { ParseResult } from './parser.js';
import { GameStateManager } from './GameStateManager.js';
import { look } from '../commands/look.js';
import { go as goCommand } from '../commands/go.js';
import { examine as examineCommand } from '../commands/examine.js';
import { take as takeCommand } from '../commands/take.js';
import { drop as dropCommand } from '../commands/drop.js';
import { inventory as inventoryCommand } from '../commands/inventory.js';
import { use as useCommand } from '../commands/use.js';

/**
 * Handler function type for processing commands
 */
export type CommandHandler = (payload: CommandPayload, state: GameStateManager) => string;

/**
 * Result from command router
 */
export interface RouterResult {
  handled: boolean;
  message: string;
}

/**
 * Command router - maps command types to handler functions
 */
export const commandRouter: Record<string, CommandHandler> = {
  /**
   * Look command - describe current location
   */
  look: (payload: CommandPayload, state: GameStateManager): string => {
    if (payload.type !== 'look') return 'Invalid look command.';
    return look(state);
  },

  /**
   * Go command - move to another room
   */
  go: (payload: CommandPayload, state: GameStateManager): string => {
    if (payload.type !== 'go') return 'Invalid go command.';
    return goCommand(state, payload.direction);
  },

  /**
   * Take command - pick up an item
   */
  take: (payload: CommandPayload, state: GameStateManager): string => {
    if (payload.type !== 'take') return 'Invalid take command.';
    return takeCommand(state, payload.itemId);
  },

  /**
   * Drop command - drop an item from inventory
   */
  drop: (payload: CommandPayload, state: GameStateManager): string => {
    if (payload.type !== 'drop') return 'Invalid drop command.';
    return dropCommand(state, payload.itemId);
  },

  /**
   * Use command - use an item
   */
  use: (payload: CommandPayload, state: GameStateManager): string => {
    if (payload.type !== 'use') return 'Invalid use command.';
    return useCommand(state, payload.itemId, payload.targetId);
  },

  /**
   * Inventory command - show player's items
   */
  inventory: (payload: CommandPayload, state: GameStateManager): string => {
    if (payload.type !== 'inventory') return 'Invalid inventory command.';
    return inventoryCommand(state);
  },

  /**
   * Help command - show available actions
   */
  help: (payload: CommandPayload, _state: GameStateManager): string => {
    if (payload.type !== 'help') return 'Invalid help command.';
    return `=== ESCAPE THE SERVER ROOM ===

AVAILABLE COMMANDS:
  look (l)          - Look around the current room
  go <dir> (n/s/e/w/u/d) - Move in a direction (north, south, east, west, up, down)
  take <item>       - Pick up an item
  drop <item>       - Drop an item from your inventory
  use <item> [on <target>] - Use an item, optionally on something
  examine <object>  - Look closely at something
  inventory (i)     - Check what you're carrying
  help (h)          - Show this help message
  restart (r)       - Restart the game
  quit (q)          - Exit the game

TIPS:
  - You can use single letters: 'n' for 'go north', 'i' for 'inventory'
  - Examine objects to find clues
  - Some items can be used on other objects to solve puzzles

Goal: Escape the server room!`;
  },

  /**
   * Quit command - exit the game
   */
  quit: (payload: CommandPayload, _state: GameStateManager): string => {
    if (payload.type !== 'quit') return 'Invalid quit command.';
    return 'Thanks for playing! Goodbye.';
  },

  /**
   * Examine command - look closely at an object
   */
  examine: (payload: CommandPayload, state: GameStateManager): string => {
    if (payload.type !== 'examine') return 'Invalid examine command.';
    return examineCommand(state, payload.targetId);
  },

  /**
   * Restart command - handled by engine but needs entry here
   */
  restart: (payload: CommandPayload, _state: GameStateManager): string => {
    if (payload.type !== 'restart') return 'Invalid restart command.';
    return 'Restarting...';
  },
};

/**
 * Route a parsed command to its handler
 * 
 * @param parseResult - Result from the parser
 * @param state - The game state manager
 * @returns RouterResult with handled status and message
 */
export function routeCommand(parseResult: ParseResult, state: GameStateManager): RouterResult {
  // If parsing failed, return the error
  if (!parseResult.success) {
    return {
      handled: false,
      message: parseResult.error || 'Unknown error occurred.',
    };
  }

  const command = parseResult.command;
  if (!command) {
    return {
      handled: false,
      message: 'No command to execute.',
    };
  }

  // Find the handler for this command type
  const handler = commandRouter[command.type];
  
  if (!handler) {
    return {
      handled: false,
      message: `Unknown command: "${command.type}". Type "help" for available commands.`,
    };
  }

  // Execute the handler
  const message = handler(command, state);
  
  return {
    handled: true,
    message,
  };
}

/**
 * Get list of supported command types
 */
export function getSupportedCommands(): string[] {
  return Object.keys(commandRouter);
}

/**
 * Check if a command type is supported
 */
export function isCommandSupported(commandType: string): boolean {
  return commandType in commandRouter;
}
