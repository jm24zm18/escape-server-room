/**
 * Help command - displays all available commands with descriptions and examples
 */

/**
 * Returns a formatted help string listing all commands, aliases, and usage
 * 
 * @returns Formatted help text
 */
export function help(): string {
  const lines: string[] = [];

  lines.push('\n=== AVAILABLE COMMANDS ===');
  lines.push('Type these commands to interact with the game. Commands are case-insensitive.');

  const commands = [
    {
      name: 'look',
      aliases: ['l'],
      description: 'Describe the current room, its items, and exits.',
      usage: 'look'
    },
    {
      name: 'go',
      aliases: ['n', 's', 'e', 'w'],
      description: 'Move in a specified direction (north, south, east, west).',
      usage: 'go north'
    },
    {
      name: 'take',
      aliases: [],
      description: 'Pick up an item from the current room and add it to your inventory.',
      usage: 'take keycard'
    },
    {
      name: 'drop',
      aliases: [],
      description: 'Remove an item from your inventory and leave it in the room.',
      usage: 'drop keycard'
    },
    {
      name: 'use',
      aliases: [],
      description: 'Use an item from your inventory, potentially on an object in the room.',
      usage: 'use keycard'
    },
    {
      name: 'inventory',
      aliases: ['i'],
      description: 'List all items currently in your possession.',
      usage: 'inventory'
    },
    {
      name: 'examine',
      aliases: [],
      description: 'Get a detailed description of an item in the room or your inventory.',
      usage: 'examine terminal'
    },
    {
      name: 'help',
      aliases: ['h', '?'],
      description: 'Display this help message.',
      usage: 'help'
    },
    {
      name: 'quit',
      aliases: ['exit'],
      description: 'End the game and exit to the terminal.',
      usage: 'quit'
    }
  ];

  for (const cmd of commands) {
    const aliasStr = cmd.aliases.length > 0 ? ` (${cmd.aliases.join('/')})` : '';
    lines.push(`\n- ${cmd.name.toUpperCase()}${aliasStr}`);
    lines.push(`  Description: ${cmd.description}`);
    lines.push(`  Example: ${cmd.usage}`);
  }

  lines.push('\nTip: You can use abbreviations for directions (n, s, e, w) and common commands like "l" for look.');

  return lines.join('\n');
}
