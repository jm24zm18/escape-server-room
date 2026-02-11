/**
 * Game items data for Escape the Server Room
 */

import { Item } from '../types/index.js';

/**
 * All items in the game
 */
export const items: Record<string, Item> = {
  screwdriver: {
    id: 'screwdriver',
    name: 'Screwdriver',
    description: 'A small Phillips-head screwdriver. The handle is worn from use.',
    takeable: true,
    useWith: 'panel',
    usedMessage: 'You use the screwdriver to unscrew the maintenance panel, revealing a keycard inside!'
  },

  keycard: {
    id: 'keycard',
    name: 'Security Keycard',
    description: 'A white plastic keycard with a magnetic strip. It has "LEVEL 3 ACCESS" printed on it.',
    takeable: true,
    useWith: 'exitDoor',
    usedMessage: 'You swipe the keycard. The reader beeps and flashes green.'
  },

  coffeeMug: {
    id: 'coffeeMug',
    name: 'Coffee Mug',
    description: 'A ceramic mug that says "I VOID WARRANTIES". It has a coffee stain inside.',
    takeable: true
  },

  manual: {
    id: 'manual',
    name: 'Server Room Manual',
    description: 'A dusty manual titled "Emergency Procedures for Server Room S-7". Inside, you find notes about the security system: "Alarm bypass code: 7734. The wire cutters in the maintenance closet can disable the alarm permanently."',
    takeable: true
  },

  badge: {
    id: 'badge',
    name: 'Security Badge',
    description: 'A laminated ID badge with a photo of someone who looks nothing like you. Name reads "J. Morrison, Security Guard".',
    takeable: true
  },

  wireCutters: {
    id: 'wireCutters',
    name: 'Wire Cutters',
    description: 'Heavy-duty wire cutters with red rubberized handles. Perfect for cutting through cables.',
    takeable: true,
    useWith: 'alarmPanel',
    usedMessage: 'You cut the alarm system wires. The red warning light flickers and dies. The alarm is now disabled.'
  },

  vendingMachine: {
    id: 'vendingMachine',
    name: 'Vending Machine',
    description: 'An old vending machine filled with snacks. The display shows "OUT OF ORDER" but you notice a loose panel on the side.',
    takeable: false
  },

  coffeeMachine: {
    id: 'coffeeMachine',
    name: 'Coffee Machine',
    description: 'A fancy espresso machine. It looks like it hasn\'t been cleaned in weeks.',
    takeable: false
  },

  alarmPanel: {
    id: 'alarmPanel',
    name: 'Alarm Panel',
    description: 'A wall-mounted alarm control panel. It shows a red "ARMED" status. There are exposed wires near the base that could be cut.',
    takeable: false
  },

  keycardReader: {
    id: 'keycardReader',
    name: 'Keycard Reader',
    description: 'A card reader next to the door. It has a small red LED and a slot for swiping keycards.',
    takeable: false
  },

  panel: {
    id: 'panel',
    name: 'Maintenance Panel',
    description: 'A metal panel on the wall with several screws. It looks like it could be opened with a screwdriver.',
    takeable: false
  },

  exitDoor: {
    id: 'exitDoor',
    name: 'Exit Door',
    description: 'A heavy steel door with an electronic lock. A sign reads "AUTHORIZED PERSONNEL ONLY". There\'s a keycard reader next to it.',
    takeable: false
  }
};

/**
 * Get an item by ID
 */
export function getItem(id: string): Item | undefined {
  return items[id];
}

/**
 * Check if an item exists
 */
export function itemExists(id: string): boolean {
  return id in items;
}

/**
 * Get all item IDs
 */
export function getAllItemIds(): string[] {
  return Object.keys(items);
}
