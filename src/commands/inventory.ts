/**
 * Inventory command - show items the player is carrying
 */

import { GameStateManager } from '../game/GameStateManager.js';
import { getItem } from '../data/items.js';

/**
 * Show all items in the player's inventory
 * 
 * @param state - The game state manager
 * @returns Inventory display message
 */
export function inventory(state: GameStateManager): string {
  const items = state.getInventory();

  if (items.length === 0) {
    return 'You are not carrying anything.';
  }

  const lines: string[] = ['You are carrying:'];
  
  for (const itemId of items) {
    const item = getItem(itemId);
    if (item) {
      lines.push(`  - ${item.name}: ${item.description}`);
    } else {
      lines.push(`  - ${itemId} (unknown item)`);
    }
  }

  return lines.join('\n');
}
