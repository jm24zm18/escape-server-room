# Escape the Server Room

A terminal-based text adventure game where you must solve puzzles to escape a locked server room before security bots catch you.

## Installation

You can run the game directly using `npx`:

```bash
npx escape-server-room
```

Or clone the repository and run:

```bash
npm install
npm run build
npm start
```

## How to Play

Type commands at the `>` prompt to interact with the world.

### Basic Commands
- `look` (or `l`): See a description of your current surroundings.
- `go <direction>` (or `n`, `s`, `e`, `w`, `u`, `d`): Move North, South, East, West, Up, or Down.
- `inventory` (or `i`): Check what items you are carrying.
- `examine <object>` (or `x`): Look closely at an object or item for more detail.
- `take <item>`: Pick up an item from the room.
- `drop <item>`: Drop an item from your inventory.
- `use <item> [on <object>]`: Use an item by itself or on something in the room.
- `help` (or `h`): Display the list of available commands.
- `restart` (or `r`): Start the game over.
- `quit` (or `q`): Exit the game.

### Objective
You are trapped in a high-security server room. You need to find a way out by exploring nearby rooms, gathering items, and solving puzzles. 

**Watch out!** After 30 turns, the security bot patrol begins. If a bot finds you, it's game over!

## Development

### Setup
- Node.js (v18 or higher recommended)
- TypeScript

```bash
npm install
```

### Build
```bash
npm run build
```

### Testing
The project uses the built-in Node.js test runner.

```bash
npm test
```

### Type Checking
```bash
npm run typecheck
```
