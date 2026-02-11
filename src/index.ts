#!/usr/bin/env node

/**
 * Escape the Server Room - A Terminal Text Adventure Game
 * 
 * You're trapped in a server room and must solve puzzles to escape.
 * Can you make it out before the security bot catches you?
 */

import { GameEngine } from './game/GameEngine.js';

// Create and start the game engine
const game = new GameEngine();
game.start();
