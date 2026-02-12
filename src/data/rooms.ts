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
    lockedExits: ['north'],
    features: {
      'server-rack': {
        id: 'server-rack',
        name: 'Server Rack',
        description: `A tall black metal rack filled with server units. The LEDs blink in patterns of green and amber. You can hear the fans whirring inside. One of the units has a sticky note attached: "Don't forget - alarm code is 7734!" The note looks recent.`
      },
      'cable-mess': {
        id: 'cable-mess',
        name: 'Cable Mess',
        description: `A tangled mess of ethernet cables, power cords, and fiber optic lines. They snake across the floor and up into the ceiling. Someone clearly didn't follow cable management best practices. You spot a label on one cable: "ALARM SYS - DO NOT CUT".`
      },
      'door-panel': {
        id: 'door-panel',
        name: 'Door Panel',
        description: `An electronic door control panel mounted next to the north exit. It has a card reader slot and a small display showing "LOCKED - KEYCARD REQUIRED". The panel looks secure - no way to bypass it without the proper keycard.`
      }
    }
  },

  hallway: {
    id: 'hallway',
    name: 'Hallway',
    description: `You stand in a long institutional hallway with fluorescent lights overhead. Doors lead in multiple directions: south to the server room, east to what looks like a break room, and west to a door marked "SECURITY". A faded motivational poster hangs crookedly on the wall.`,
    exits: new Map<Direction, string>([
      ['south', 'serverRoom'],
      ['east', 'breakRoom'],
      ['west', 'securityOffice'],
      ['north', 'exit']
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
    asciiArt: undefined,
    features: {
      'vending-machine': {
        id: 'vending-machine',
        name: 'Vending Machine',
        description: `A large snack vending machine. The digital display reads "OUT OF ORDER" in red letters. Through the glass, you can see various snacks: chips, candy bars, and energy drinks. A loose panel on the side rattles when you touch it, but it's too well secured to open without tools.`
      },
      'coffee-machine': {
        id: 'coffee-machine',
        name: 'Coffee Machine',
        description: `A fancy espresso machine with multiple buttons and settings. It looks like it was top-of-the-line once, but now it's covered in coffee stains and mineral deposits. The water reservoir is empty and there's a cryptic error message: "DESCALE REQUIRED". Someone has taped a note to it: "BROKEN - USE AT OWN RISK".`
      }
    }
  },

  securityOffice: {
    id: 'securityOffice',
    name: 'Security Office',
    description: `The security office has monitors showing camera feeds (currently offline). An alarm control panel is mounted on the wall, showing a red "ARMED" status with exposed wires at its base. A desk has been knocked over, papers scattered everywhere. You spot a security badge on the floor and wire cutters in an open drawer. There's also a keycard reader on the wall next to a locked cabinet.`,
    exits: new Map<Direction, string>([
      ['east', 'hallway']
    ]),
    items: ['badge', 'wireCutters', 'alarmPanel', 'keycardReader'],
    asciiArt: undefined,
    features: {
      'monitors': {
        id: 'monitors',
        name: 'Security Monitors',
        description: `A bank of six monitors mounted on the wall, each supposed to show camera feeds from around the building. Currently, all screens display "NO SIGNAL" in blue text. The power lights are on, so the monitors themselves work - the cameras must be offline. A sticky note on the frame reads: "Camera system maintenance scheduled for next week."`
      },
      'alarm-panel': {
        id: 'alarm-panel',
        name: 'Alarm Panel',
        description: `A wall-mounted alarm control panel with a keypad and status display. The red "ARMED" light pulses ominously. At the base of the panel, you notice a bundle of exposed wires - someone must have been doing maintenance work. A small label reads: "MASTER ALARM CONTROL - Building evacuation required for after-hours exit". The wires could be cut to permanently disable the system.`
      }
    }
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
