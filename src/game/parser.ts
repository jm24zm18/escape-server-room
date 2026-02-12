/**
 * Input parser for Escape the Server Room
 * Parses player input and returns structured command objects
 */

import { Direction, CommandPayload, CommandType } from '../types/index.js';

/**
 * Valid directions for movement
 */
const DIRECTIONS: Set<string> = new Set(['north', 'south', 'east', 'west', 'up', 'down']);

/**
 * Command aliases - short versions of commands
 */
const ALIASES: Record<string, { type: CommandType; args?: string }> = {
  'n': { type: 'go', args: 'north' },
  's': { type: 'go', args: 'south' },
  'e': { type: 'go', args: 'east' },
  'w': { type: 'go', args: 'west' },
  'u': { type: 'go', args: 'up' },
  'd': { type: 'go', args: 'down' },
  'i': { type: 'inventory' },
  'inv': { type: 'inventory' },
  'l': { type: 'look' },
  'h': { type: 'help' },
  'q': { type: 'quit' },
  'x': { type: 'examine' },
  'r': { type: 'restart' },
};

/**
 * Valid command types
 */
const VALID_COMMANDS: Set<CommandType> = new Set([
  'look', 'go', 'take', 'drop', 'use', 'inventory', 'help', 'quit', 'examine', 'restart'
]);

/**
 * Parse result returned by parseInput
 */
export interface ParseResult {
  success: boolean;
  command?: CommandPayload;
  error?: string;
}

/**
 * Check if a string is a valid direction
 */
function isValidDirection(dir: string): dir is Direction {
  return DIRECTIONS.has(dir);
}

/**
 * Normalize input: lowercase and trim whitespace
 */
function normalize(input: string): string {
  return input.toLowerCase().trim();
}

/**
 * Tokenize input into words
 */
function tokenize(input: string): string[] {
  return normalize(input).split(/\s+/).filter(word => word.length > 0);
}

/**
 * Parse player input and return a structured command
 * 
 * @param input - Raw player input string
 * @returns ParseResult with success status and command payload or error
 */
export function parseInput(input: string): ParseResult {
  // Handle empty input
  if (!input || normalize(input).length === 0) {
    return { success: false, error: 'Please enter a command.' };
  }

  const tokens = tokenize(input);
  
  // Handle empty tokens (shouldn't happen after normalize check, but be safe)
  if (tokens.length === 0) {
    return { success: false, error: 'Please enter a command.' };
  }

  const [firstToken, ...rest] = tokens;
  const args = rest.join(' ');

  // Check for single-character aliases first
  if (tokens.length === 1 && ALIASES[firstToken]) {
    const alias = ALIASES[firstToken];
    return buildCommand(alias.type, alias.args || '');
  }

  // Handle aliases when followed by args
  // e.g., "n" alone is handled above, but "n something" or "x panel" need special handling
  if (ALIASES[firstToken]) {
    const alias = ALIASES[firstToken];
    // For direction aliases, ignore extra args and use the alias direction
    // For examine alias "x", pass the args as the target
    if (alias.type === 'examine') {
      return buildCommand('examine', args);
    }
    // For go aliases, use the alias direction or override with args
    if (alias.type === 'go') {
      return buildCommand('go', args || alias.args || '');
    }
    return buildCommand(alias.type, alias.args || '');
  }

  // Handle full commands
  if (VALID_COMMANDS.has(firstToken as CommandType)) {
    return buildCommand(firstToken as CommandType, args);
  }

  // Unknown command
  return { 
    success: false, 
    error: `Unknown command: "${firstToken}". Type "help" for available commands.` 
  };
}

/**
 * Build a command payload based on command type and arguments
 */
function buildCommand(type: CommandType, args: string): ParseResult {
  switch (type) {
    case 'look':
      return { success: true, command: { type: 'look' } };

    case 'go':
      return buildGoCommand(args);

    case 'take':
      return buildTakeCommand(args);

    case 'drop':
      return buildDropCommand(args);

    case 'use':
      return buildUseCommand(args);

    case 'inventory':
      return { success: true, command: { type: 'inventory' } };

    case 'help':
      return { success: true, command: { type: 'help' } };

    case 'quit':
      return { success: true, command: { type: 'quit' } };

    case 'examine':
      return buildExamineCommand(args);

    case 'restart':
      return { success: true, command: { type: 'restart' } };

    default:
      return { success: false, error: `Unknown command type: ${type}` };
  }
}

/**
 * Build a go command, validating direction
 */
function buildGoCommand(args: string): ParseResult {
  // Handle "go to <place>" as a common variation (just take the direction part)
  const normalizedArgs = args.replace(/^to\s+/, '').trim();
  
  if (!normalizedArgs) {
    return { success: false, error: 'Go where? Specify a direction (north, south, east, west, up, down).' };
  }

  const direction = normalizedArgs.split(/\s+/)[0];
  
  if (!isValidDirection(direction)) {
    return { 
      success: false, 
      error: `"${direction}" is not a valid direction. Try north, south, east, west, up, or down.` 
    };
  }

  return { success: true, command: { type: 'go', direction } };
}

/**
 * Build a take command
 */
function buildTakeCommand(args: string): ParseResult {
  // Handle "take the keycard" - remove articles
  const itemId = normalizeItemName(args);

  if (!itemId) {
    return { success: false, error: 'Take what?' };
  }

  return { success: true, command: { type: 'take', itemId } };
}

/**
 * Build a drop command
 */
function buildDropCommand(args: string): ParseResult {
  const itemId = normalizeItemName(args);

  if (!itemId) {
    return { success: false, error: 'Drop what?' };
  }

  return { success: true, command: { type: 'drop', itemId } };
}

/**
 * Build a use command
 * Supports formats: "use item", "use item on target"
 */
function buildUseCommand(args: string): ParseResult {
  if (!args) {
    return { success: false, error: 'Use what?' };
  }

  // Check for "on" keyword to split item and target
  const onIndex = args.indexOf(' on ');
  
  if (onIndex !== -1) {
    const itemId = normalizeItemName(args.substring(0, onIndex));
    const targetId = normalizeItemName(args.substring(onIndex + 4));
    
    if (!itemId) {
      return { success: false, error: 'Use what on what?' };
    }
    
    return { 
      success: true, 
      command: { type: 'use', itemId, targetId } 
    };
  }

  // Simple "use item" format
  const itemId = normalizeItemName(args);
  
  if (!itemId) {
    return { success: false, error: 'Use what?' };
  }

  return { success: true, command: { type: 'use', itemId } };
}

/**
 * Build an examine command
 */
function buildExamineCommand(args: string): ParseResult {
  const targetId = normalizeItemName(args);

  if (!targetId) {
    return { success: false, error: 'Examine what?' };
  }

  return { success: true, command: { type: 'examine', targetId } };
}

/**
 * Normalize item name: remove articles, convert to simple id format
 */
function normalizeItemName(input: string): string {
  if (!input) return '';
  
  // Remove common articles
  let normalized = input.toLowerCase()
    .replace(/^(the|a|an)\s+/, '')
    .trim();
  
  // Convert spaces to simple format for matching
  // The game data uses kebab-case IDs
  normalized = normalized.replace(/\s+/g, '-');
  
  return normalized;
}

/**
 * Get the raw command type from input (useful for routing)
 */
export function getCommandType(input: string): CommandType | null {
  const tokens = tokenize(input);
  if (tokens.length === 0) return null;
  
  const first = tokens[0];
  
  // Check aliases
  if (ALIASES[first]) {
    return ALIASES[first].type;
  }
  
  // Check full commands
  if (VALID_COMMANDS.has(first as CommandType)) {
    return first as CommandType;
  }
  
  return null;
}
