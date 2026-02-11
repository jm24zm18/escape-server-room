/**
 * Tests for room data validation
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { rooms, getRoom, roomExists, getAllRoomIds, getStartingRoom, getExitDestination } from './rooms.js';
import { Room, Direction } from '../types/index.js';

describe('Rooms Data', () => {
  it('should have at least 5 rooms', () => {
    const roomCount = Object.keys(rooms).length;
    assert.ok(roomCount >= 5, `Expected at least 5 rooms, found ${roomCount}`);
  });

  it('should have all required rooms', () => {
    const requiredRooms = ['serverRoom', 'hallway', 'breakRoom', 'securityOffice', 'exit'];
    for (const roomId of requiredRooms) {
      assert.ok(roomId in rooms, `Missing required room: ${roomId}`);
    }
  });

  it('should have valid structure for each room', () => {
    for (const [id, room] of Object.entries(rooms)) {
      // Check id matches key
      assert.strictEqual(room.id, id, `Room id ${room.id} doesn't match key ${id}`);
      
      // Check required string fields
      assert.ok(typeof room.name === 'string' && room.name.length > 0, 
        `Room ${id} missing valid name`);
      assert.ok(typeof room.description === 'string' && room.description.length > 0, 
        `Room ${id} missing valid description`);
      
      // Check exits is a Map
      assert.ok(room.exits instanceof Map, 
        `Room ${id} exits should be a Map`);
      
      // Check items is an array
      assert.ok(Array.isArray(room.items), 
        `Room ${id} items should be an array`);
      
      // Check asciiArt is either undefined or string
      if (room.asciiArt !== undefined) {
        assert.ok(typeof room.asciiArt === 'string', 
          `Room ${id} asciiArt should be string if defined`);
      }
    }
  });

  it('should have Server Room as starting location with north exit to hallway', () => {
    const serverRoom = rooms.serverRoom;
    assert.ok(serverRoom, 'Server Room should exist');
    
    const northExit = serverRoom.exits.get('north');
    assert.strictEqual(northExit, 'hallway', 
      'Server Room should have north exit to hallway');
  });

  it('should have Server Room with locked north exit initially', () => {
    const serverRoom = rooms.serverRoom;
    assert.ok(serverRoom, 'Server Room should exist');
    assert.ok(serverRoom.lockedExits, 'Server Room should have lockedExits defined');
    assert.ok(serverRoom.lockedExits?.includes('north'), 
      'Server Room north exit should be locked initially');
  });

  it('should have Hallway connecting to all main rooms', () => {
    const hallway = rooms.hallway;
    assert.ok(hallway, 'Hallway should exist');
    
    assert.strictEqual(hallway.exits.get('south'), 'serverRoom', 
      'Hallway should connect south to serverRoom');
    assert.strictEqual(hallway.exits.get('east'), 'breakRoom', 
      'Hallway should connect east to breakRoom');
    assert.strictEqual(hallway.exits.get('west'), 'securityOffice', 
      'Hallway should connect west to securityOffice');
  });

  it('should have Exit room requiring puzzle solution', () => {
    const exit = rooms.exit;
    assert.ok(exit, 'Exit should exist');
    
    assert.strictEqual(exit.exits.get('south'), 'hallway', 
      'Exit should connect south to hallway');
  });

  it('should have items in appropriate rooms', () => {
    // Server room should have screwdriver
    assert.ok(rooms.serverRoom.items.includes('screwdriver'), 
      'Server Room should contain screwdriver');
    
    // Break room should have coffee mug and manual
    assert.ok(rooms.breakRoom.items.includes('coffeeMug'), 
      'Break Room should contain coffee mug');
    assert.ok(rooms.breakRoom.items.includes('manual'), 
      'Break Room should contain manual');
    
    // Security office should have badge and wire cutters
    assert.ok(rooms.securityOffice.items.includes('badge'), 
      'Security Office should contain badge');
    assert.ok(rooms.securityOffice.items.includes('wireCutters'), 
      'Security Office should contain wire cutters');
  });

  it('should have ASCII art for key locations', () => {
    assert.ok(rooms.serverRoom.asciiArt, 'Server Room should have ASCII art');
    assert.ok(rooms.hallway.asciiArt, 'Hallway should have ASCII art');
    assert.ok(rooms.exit.asciiArt, 'Exit should have ASCII art');
  });

  it('should have bidirectional connections between rooms', () => {
    // Server Room <-> Hallway
    assert.strictEqual(rooms.serverRoom.exits.get('north'), 'hallway');
    assert.strictEqual(rooms.hallway.exits.get('south'), 'serverRoom');
    
    // Hallway <-> Break Room
    assert.strictEqual(rooms.hallway.exits.get('east'), 'breakRoom');
    assert.strictEqual(rooms.breakRoom.exits.get('west'), 'hallway');
    
    // Hallway <-> Security Office
    assert.strictEqual(rooms.hallway.exits.get('west'), 'securityOffice');
    assert.strictEqual(rooms.securityOffice.exits.get('east'), 'hallway');
  });
});

describe('Room Helper Functions', () => {
  it('getRoom should return room for valid id', () => {
    const room = getRoom('serverRoom');
    assert.ok(room);
    assert.strictEqual(room?.id, 'serverRoom');
  });

  it('getRoom should return undefined for invalid id', () => {
    const room = getRoom('nonexistent');
    assert.strictEqual(room, undefined);
  });

  it('roomExists should return true for valid rooms', () => {
    assert.strictEqual(roomExists('serverRoom'), true);
    assert.strictEqual(roomExists('hallway'), true);
  });

  it('roomExists should return false for invalid rooms', () => {
    assert.strictEqual(roomExists('nonexistent'), false);
  });

  it('getAllRoomIds should return all room keys', () => {
    const ids = getAllRoomIds();
    assert.ok(Array.isArray(ids));
    assert.ok(ids.length >= 5);
    assert.ok(ids.includes('serverRoom'));
    assert.ok(ids.includes('hallway'));
    assert.ok(ids.includes('exit'));
  });

  it('getStartingRoom should return server room', () => {
    const start = getStartingRoom();
    assert.strictEqual(start.id, 'serverRoom');
  });

  it('getExitDestination should return destination room id', () => {
    const dest = getExitDestination('serverRoom', 'north');
    assert.strictEqual(dest, 'hallway');
  });

  it('getExitDestination should return undefined for invalid exit', () => {
    const dest = getExitDestination('serverRoom', 'east');
    assert.strictEqual(dest, undefined);
  });

  it('getExitDestination should return undefined for invalid room', () => {
    const dest = getExitDestination('nonexistent', 'north');
    assert.strictEqual(dest, undefined);
  });
});
