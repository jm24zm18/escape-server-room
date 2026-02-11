/**
 * Command router for Escape the Server Room
 * Maps parsed commands to their handler functions
 */

import { CommandPayload } from '../types/index.js';
import { ParseResult } from './parser.js';

/**
 * Handler function type for processing commands
 */
export type CommandHandler = (payload: CommandPayload) => string;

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
  look: (payload: CommandPayload): string => {
    if (payload.type !== 'look') return 'Invalid look command.';
    return '[Look handler not yet implemented]';
  },

  /**
   * Go command - move to another room
   */
  go: (payload: CommandPayload): string => {
    if (payload.type !== 'go') return 'Invalid go command.';
    return `[Go handler not yet implemented: ${payload.direction}]`;
  },

  /**
   * Take command - pick up an item
   */
  take: (payload: CommandPayload): string => {
    if (payload.type !== 'take') return 'Invalid take command.';
    return `[Take handler not yet implemented: ${payload.itemId}]`;
  },

  /**
   * Drop command - drop an item from inventory
   */
  drop: (payload: CommandPayload): string => {
    if (payload.type !== 'drop') return 'Invalid drop command.';
    return `[Drop handler not yet implemented: ${payload.itemId}]`;
  },

  /**
   * Use command - use an item
   */
  use: (payload: CommandPayload): string => {
    if (payload.type !== 'use') return 'Invalid use command.';
    const target = payload.targetId ? ` on ${payload.targetId}` : '';
    return `[Use handler not yet implemented: ${payload.itemId}${target}]`;
  },

  /**
   * Inventory command - show player's items
   */
  inventory: (payload: CommandPayload): string => {
    if (payload.type !== 'inventory') return 'Invalid inventory command.';
    return '[Inventory handler not yet implemented]';
  },

  /**
   * Help command - show available actions
   */
  help: (payload: CommandPayload): string => {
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
  quit: (payload: CommandPayload): string => {
    if (payload.type !== 'quit') return 'Invalid quit command.';
    return 'Thanks for playing! Goodbye.';
  },

  /**
   * Examine command - look closely at an object
   */
  examine: (payload: CommandPayload): string => {
    if (payload.type !== 'examine') return 'Invalid examine command.';
    return `[Examine handler not yet implemented: ${payload.targetId}]`;
  },
};

/**
 * Route a parsed command to its handler
 * 
 * @param parseResult - Result from the parser
 * @returns RouterResult with handled status and message
 */
export function routeCommand(parseResult: ParseResult): RouterResult {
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
  const message = handler(command);
  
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
