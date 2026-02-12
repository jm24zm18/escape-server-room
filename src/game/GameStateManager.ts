/**
 * Game State Manager - manages the state of the game
 */

import { GameState } from '../types/index.js';

/**
 * Manages the game state including player location, inventory, and puzzle progress
 */
export class GameStateManager {
  private state: GameState;

  constructor() {
    this.state = {
      currentRoom: 'serverRoom',
      inventory: [],
      puzzlesSolved: [],
      gameOver: false,
      won: false,
      turnCount: 0
    };
  }

  /**
   * Get current turn count
   */
  getTurnCount(): number {
    return this.state.turnCount;
  }

  /**
   * Increment turn count
   */
  incrementTurn(): void {
    this.state.turnCount++;
  }

  /**
   * Get security bot location
   */
  getBotLocation(): string | undefined {
    return this.state.botLocation;
  }

  /**
   * Set security bot location
   */
  setBotLocation(roomId: string | undefined): void {
    this.state.botLocation = roomId;
  }

  /**
   * Get the current room ID
   */
  getCurrentRoom(): string {
    return this.state.currentRoom;
  }

  /**
   * Move to a different room
   */
  moveTo(roomId: string): void {
    this.state.currentRoom = roomId;
  }

  /**
   * Add an item to the inventory
   */
  addItem(itemId: string): void {
    if (!this.state.inventory.includes(itemId)) {
      this.state.inventory.push(itemId);
    }
  }

  /**
   * Remove an item from the inventory
   */
  removeItem(itemId: string): boolean {
    const index = this.state.inventory.indexOf(itemId);
    if (index !== -1) {
      this.state.inventory.splice(index, 1);
      return true;
    }
    return false;
  }

  /**
   * Check if an item is in the inventory
   */
  hasItem(itemId: string): boolean {
    return this.state.inventory.includes(itemId);
  }

  /**
   * Get the current inventory
   */
  getInventory(): string[] {
    return [...this.state.inventory];
  }

  /**
   * Mark a puzzle as solved
   */
  solvePuzzle(puzzleId: string): void {
    if (!this.state.puzzlesSolved.includes(puzzleId)) {
      this.state.puzzlesSolved.push(puzzleId);
    }
  }

  /**
   * Check if a puzzle has been solved
   */
  isPuzzleSolved(puzzleId: string): boolean {
    return this.state.puzzlesSolved.includes(puzzleId);
  }

  /**
   * Get all solved puzzle IDs
   */
  getSolvedPuzzles(): string[] {
    return [...this.state.puzzlesSolved];
  }

  /**
   * Set game over state
   */
  setGameOver(won: boolean = false): void {
    this.state.gameOver = true;
    this.state.won = won;
  }

  /**
   * Check if game is over
   */
  isGameOver(): boolean {
    return this.state.gameOver;
  }

  /**
   * Check if player has won
   */
  hasWon(): boolean {
    return this.state.won;
  }

  /**
   * Get the full game state (for saving/loading)
   */
  getState(): GameState {
    return { ...this.state };
  }

  /**
   * Restore a previous game state
   */
  setState(state: GameState): void {
    this.state = { ...state };
  }

  /**
   * Reset the game to initial state
   */
  reset(): void {
    this.state = {
      currentRoom: 'serverRoom',
      inventory: [],
      puzzlesSolved: [],
      gameOver: false,
      won: false,
      turnCount: 0,
      botLocation: undefined
    };
  }
}
