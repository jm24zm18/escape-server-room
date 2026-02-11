/**
 * Game Engine - Main game loop for Escape the Server Room
 */

import * as readline from 'readline';
import { GameStateManager } from './GameStateManager.js';
import { parseInput } from './parser.js';
import { routeCommand } from './commandRouter.js';
import { getRoom } from '../data/rooms.js';

/**
 * Welcome message displayed on game start
 */
const WELCOME_MESSAGE = `
╔══════════════════════════════════════════════════════════════╗
║                    ESCAPE THE SERVER ROOM                     ║
╠══════════════════════════════════════════════════════════════╣
║  You wake up in a dark server room. The door is locked and   ║
║  the security system is armed. You need to find a way out    ║
║  before the security bot patrol catches you!                  ║
║                                                               ║
║  Type "help" for available commands. Good luck!               ║
╚══════════════════════════════════════════════════════════════╝
`;

/**
 * Goodbye message
 */
const GOODBYE_MESSAGE = 'Thanks for playing! Goodbye.';

/**
 * Main game engine that handles the game loop and player input
 */
export class GameEngine {
  private rl: readline.Interface | null = null;
  private stateManager: GameStateManager;
  private running: boolean = false;

  constructor() {
    this.stateManager = new GameStateManager();
  }

  /**
   * Start the game loop
   */
  start(): void {
    // Create readline interface
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    this.running = true;

    // Handle SIGINT (Ctrl+C) gracefully
    this.setupSignalHandlers();

    // Display welcome message
    console.log(WELCOME_MESSAGE);

    // Display initial room
    this.displayCurrentRoom();

    // Start the input loop
    this.promptForInput();
  }

  /**
   * Stop the game loop and exit cleanly
   */
  stop(): void {
    this.running = false;
    
    if (this.rl) {
      this.rl.close();
      this.rl = null;
    }
  }

  /**
   * Set up signal handlers for graceful shutdown
   */
  private setupSignalHandlers(): void {
    const handleSignal = () => {
      console.log('\n' + GOODBYE_MESSAGE);
      this.stop();
      process.exit(0);
    };

    process.on('SIGINT', handleSignal);
    
    // Only handle SIGTERM if not already handled
    if (!process.listeners('SIGTERM').length) {
      process.on('SIGTERM', handleSignal);
    }
  }

  /**
   * Display the current room's description and ASCII art
   */
  private displayCurrentRoom(): void {
    const roomId = this.stateManager.getCurrentRoom();
    const room = getRoom(roomId);

    if (!room) {
      console.log('You are in an unknown location.');
      return;
    }

    // Display ASCII art if available
    if (room.asciiArt) {
      console.log(room.asciiArt);
    }

    // Display room name and description
    console.log(`\n=== ${room.name} ===`);
    console.log(room.description);

    // Display items in the room
    if (room.items.length > 0) {
      console.log('\nYou can see: ' + room.items.join(', '));
    }

    // Display available exits
    const exits = Array.from(room.exits.keys());
    if (exits.length > 0) {
      const lockedExits = room.lockedExits || [];
      const exitDescriptions = exits.map(exit => {
        const isLocked = lockedExits.includes(exit);
        return isLocked ? `${exit} (locked)` : exit;
      });
      console.log('\nExits: ' + exitDescriptions.join(', '));
    }

    console.log(''); // Empty line for readability
  }

  /**
   * Prompt the player for input
   */
  private promptForInput(): void {
    if (!this.running || !this.rl) {
      return;
    }

    this.rl.question('> ', (input: string) => {
      this.handleInput(input);
    });
  }

  /**
   * Handle player input
   */
  private handleInput(input: string): void {
    // Parse the input
    const parseResult = parseInput(input);

    // Route to command handler
    const result = routeCommand(parseResult, this.stateManager);

    // Display the result message
    console.log(result.message);

    // Check for quit command
    if (parseResult.success && parseResult.command?.type === 'quit') {
      this.stop();
      return;
    }

    // Continue the loop if still running
    if (this.running) {
      this.promptForInput();
    }
  }

  /**
   * Get the current game state
   */
  getState(): GameStateManager {
    return this.stateManager;
  }

  /**
   * Check if the game is currently running
   */
  isRunning(): boolean {
    return this.running;
  }
}
