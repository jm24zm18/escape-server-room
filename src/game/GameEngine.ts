/**
 * Game Engine - Main game loop for Escape the Server Room
 */

import * as readline from 'readline';
import { GameStateManager } from './GameStateManager.js';
import { parseInput } from './parser.js';
import { routeCommand } from './commandRouter.js';
import { getRoom, getAllRoomIds } from '../data/rooms.js';
import { ASCII_ART } from '../data/asciiArt.js';

/**
 * Welcome message displayed on game start
 */
const WELCOME_MESSAGE = `
╔══════════════════════════════════════════════════════════════╗
║                    ESCAPE THE SERVER ROOM                     ║
╠══════════════════════════════════════════════════════════════╣
║  You wake up in a dark, cold server room. The last thing    ║
║  you remember was finishing a late-night deployment. Now,    ║
║  the door is locked and the security system is armed.        ║
║                                                              ║
║  Your objective: Escape the building before the security     ║
║  bot patrol catches you. You have roughly 30 turns before    ║
║  active patrolling begins.                                   ║
║                                                              ║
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
    console.log(ASCII_ART.TITLE);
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

    // Check game over state before prompting
    if (this.stateManager.isGameOver()) {
      this.handleEndGame();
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

    // Check for restart command
    if (parseResult.success && parseResult.command?.type === 'restart') {
      this.stateManager.reset();
      console.log('\n--- Restarting Game ---\n');
      console.log(ASCII_ART.TITLE);
      console.log(WELCOME_MESSAGE);
      this.displayCurrentRoom();
      this.promptForInput();
      return;
    }

    // Process turn logic (bot movement, etc.) if the command was successful
    // and was an action command (not help/quit/inventory/look/examine)
    const isAction = parseResult.success && 
      ['go', 'take', 'drop', 'use'].includes(parseResult.command?.type || '');
    
    if (isAction) {
      this.processTurn();
    }

    // Continue the loop if still running
    if (this.running) {
      this.promptForInput();
    }
  }

  /**
   * Process a game turn
   */
  private processTurn(): void {
    if (this.stateManager.isGameOver()) return;

    this.stateManager.incrementTurn();
    const turns = this.stateManager.getTurnCount();

    // Security bot logic
    if (turns === 25) {
      console.log('\n[WARNING] You hear a distant metallic clanking. The security bot has been activated!');
    } else if (turns === 30) {
      console.log('\n[WARNING] The clanking is getting louder. The security bot is now patrolling the building!');
      // Spawn bot in a random room that is NOT the player's room
      const rooms = getAllRoomIds();
      const playerRoom = this.stateManager.getCurrentRoom();
      const otherRooms = rooms.filter(r => r !== playerRoom);
      const startRoom = otherRooms[Math.floor(Math.random() * otherRooms.length)];
      this.stateManager.setBotLocation(startRoom);
    } else if (turns > 30) {
      this.moveBot();
    }

    // Check if bot caught player
    const botLoc = this.stateManager.getBotLocation();
    const playerLoc = this.stateManager.getCurrentRoom();
    
    if (botLoc && botLoc === playerLoc) {
      console.log('\nSuddenly, a red laser dot appears on your chest. You turn around to see the security bot looming over you!');
      console.log('Bot: "INTRUDER DETECTED. AUTHORIZATION FAILED. DETENTION PROTOCOL INITIATED."');
      this.stateManager.setGameOver(false); // Game over, not won
    }
  }

  /**
   * Move the security bot to a random adjacent room
   */
  private moveBot(): void {
    const botLoc = this.stateManager.getBotLocation();
    if (!botLoc) return;

    const currentRoom = getRoom(botLoc);
    if (!currentRoom) return;

    const exits = Array.from(currentRoom.exits.values());
    if (exits.length === 0) return;

    // Move to a random connected room
    const nextRoom = exits[Math.floor(Math.random() * exits.length)];
    this.stateManager.setBotLocation(nextRoom);

    // Check if bot is nearby for warning
    const playerLoc = this.stateManager.getCurrentRoom();
    const playerRoom = getRoom(playerLoc);
    
    if (nextRoom === playerLoc) {
      // Handled in processTurn
    } else if (playerRoom && Array.from(playerRoom.exits.values()).includes(nextRoom)) {
      console.log('\n[WARNING] You hear the whirring of servos and metallic footsteps in a nearby room...');
    }
  }

  /**
   * Handle end of game (win or lose)
   */
  private handleEndGame(): void {
    if (this.stateManager.hasWon()) {
      console.log(ASCII_ART.VICTORY);
      console.log('CONGRATULATIONS! You successfully escaped the server room!');
      
      // Display stats
      const turns = this.stateManager.getTurnCount();
      const puzzles = this.stateManager.getSolvedPuzzles().length;
      console.log(`\n=== MISSION STATS ===`);
      console.log(`Turns taken: ${turns}`);
      console.log(`Puzzles solved: ${puzzles}`);
      console.log(`=====================\n`);
    } else {
      console.log(ASCII_ART.GAME_OVER);
      console.log('GAME OVER! You were caught by the security bot.');
    }

    this.rl?.question('\nWould you like to restart? (y/n) ', (answer) => {
      if (answer.toLowerCase().startsWith('y')) {
        this.stateManager.reset();
        console.log('\n--- Restarting Game ---\n');
        console.log(ASCII_ART.TITLE);
        console.log(WELCOME_MESSAGE);
        this.displayCurrentRoom();
        this.promptForInput();
      } else {
        console.log(GOODBYE_MESSAGE);
        this.stop();
      }
    });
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
