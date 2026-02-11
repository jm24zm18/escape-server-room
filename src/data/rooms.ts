/**
 * Game rooms data for Escape the Server Room
 */

import { Room, Direction } from '../types/index.js';

/**
 * ASCII art for key locations
 */
const serverRoomArt = `
+-----------------------+
|  ╔═════════════════╗  |
|  ║   SERVER RACK   ║  |
|  ║  ┌───┐ ┌───┐    ║  |
|  ║  │░░░│ │░░░│    ║  |
|  ║  │░░░│ │░░░│    ║  |
|  ║  └───┘ └───┘    ║  |
|  ╚═════════════════╝  |
|    [==]     [==]      |
|   PANEL    DOOR       |
+-----------------------+
`;

const hallwayArt = `
+-----------------------+
|                       |
|    ═══════════════    |
|    H    H    H    H   |
|    ═══════════════    |
|                       |
| [DOOR] [DOOR] [DOOR]  |
|                       |
+-----------------------+
`;

const exitArt = `
+-----------------------+
|     ╔═══════════╗     |
|     ║           ║     |
|     ║   EXIT    ║     |
|     ║   ████    ║     |
|     ║   ████    ║     |
|     ╚═══════════╝     |
|    [KEYCARD REQ]      |
|    [ALARM CHECK]      |
+-----------------------+
`;

/**
 * All rooms in the game
 */
export const rooms: Record<string, Room> = {
  serverRoom: {
    id: 'serverRoom',
    name: 'Server Room',
    description: `You are in a cold, humming server room. Rows of server racks line the walls, their LEDs blinking in the dim light. The air conditioning hums overhead. A maintenance panel is mounted on the east wall, and a heavy door leads north to the hallway. You notice a screwdriver lying on the floor near one of the racks.`,
    exits: new Map<Direction, string>([
      ['north', 'hallway']
    ]),
    items: ['screwdriver', 'panel'],
    asciiArt: serverRoomArt,
    lockedExits: ['north']
  },

  hallway: {
    id: 'hallway',
    name: 'Hallway',
    description: `You stand in a long institutional hallway with fluorescent lights overhead. Doors lead in multiple directions: south to the server room, east to what looks like a break room, and west to a door marked "SECURITY". A faded motivational poster hangs crookedly on the wall.`,
    exits: new Map<Direction, string>([
      ['south', 'serverRoom'],
      ['east', 'breakRoom'],
      ['west', 'securityOffice']
    ]),
    items: [],
    asciiArt: hallwayArt
  },

  breakRoom: {
    id: 'breakRoom',
    name: 'Break Room',
    description: `A small, cluttered break room. A vending machine stands in the corner, displaying an "OUT OF ORDER" sign. Next to it is an espresso machine that looks like it hasn't been cleaned in weeks. A table with chairs sits in the center, and there's a coffee mug abandoned on it. A manual of some kind rests on the counter.`,
    exits: new Map<Direction, string>([
      ['west', 'hallway']
    ]),
    items: ['coffeeMug', 'manual', 'vendingMachine', 'coffeeMachine'],
    asciiArt: undefined
  },

  securityOffice: {
    id: 'securityOffice',
    name: 'Security Office',
    description: `The security office has monitors showing camera feeds (currently offline). An alarm control panel is mounted on the wall, showing a red "ARMED" status with exposed wires at its base. A desk has been knocked over, papers scattered everywhere. You spot a security badge on the floor and wire cutters in an open drawer. There's also a keycard reader on the wall next to a locked cabinet.`,
    exits: new Map<Direction, string>([
      ['east', 'hallway']
    ]),
    items: ['badge', 'wireCutters', 'alarmPanel', 'keycardReader'],
    asciiArt: undefined
  },

  exit: {
    id: 'exit',
    name: 'Building Exit',
    description: `You've found the building exit! A heavy steel door blocks your way, with an electronic lock that requires a keycard. A sign reads "AUTHORIZED PERSONNEL ONLY - ALARM MUST BE DISABLED FOR AFTER-HOURS EXIT". This is your way out, but you'll need the keycard AND to disable the alarm system first.`,
    exits: new Map<Direction, string>([
      ['south', 'hallway']
    ]),
    items: ['exitDoor'],
    asciiArt: exitArt
  }
};

/**
 * Get a room by ID
 */
export function getRoom(id: string): Room | undefined {
  return rooms[id];
}

/**
 * Check if a room exists
 */
export function roomExists(id: string): boolean {
  return id in rooms;
}

/**
 * Get all room IDs
 */
export function getAllRoomIds(): string[] {
  return Object.keys(rooms);
}

/**
 * Get the starting room
 */
export function getStartingRoom(): Room {
  return rooms.serverRoom;
}

/**
 * Get connecting room from an exit
 */
export function getExitDestination(roomId: string, direction: Direction): string | undefined {
  const room = rooms[roomId];
  if (!room) return undefined;
  return room.exits.get(direction);
}
