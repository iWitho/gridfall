import { v4 as uuidv4 } from 'uuid';

export class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  createRoom({ isPrivate = false, maxPlayers = 2, createdBy = null } = {}) {
    const roomId = uuidv4();
    const roomCode = this.generateRoomCode();
    
    const room = {
      id: roomId,
      code: roomCode,
      isPrivate,
      maxPlayers,
      createdBy,
      createdAt: new Date(),
      players: [],
      gameState: null
    };
    
    this.rooms.set(roomCode, room);
    
    console.log(`Created room ${roomCode} (${isPrivate ? 'private' : 'public'})`);
    return room;
  }

  getRoom(roomCode) {
    return this.rooms.get(roomCode) || null;
  }

  deleteRoom(roomCode) {
    const deleted = this.rooms.delete(roomCode);
    if (deleted) {
      console.log(`Deleted room ${roomCode}`);
    }
    return deleted;
  }

  getPublicRooms() {
    return Array.from(this.rooms.values())
      .filter(room => !room.isPrivate && room.players.length < room.maxPlayers)
      .map(room => ({
        code: room.code,
        maxPlayers: room.maxPlayers,
        currentPlayers: room.players.length,
        createdAt: room.createdAt
      }));
  }

  getAllRooms() {
    return Array.from(this.rooms.values());
  }

  getRoomCount() {
    return this.rooms.size;
  }

  cleanupEmptyRooms() {
    let cleaned = 0;
    for (const [roomCode, room] of this.rooms.entries()) {
      if (room.players.length === 0) {
        this.rooms.delete(roomCode);
        cleaned++;
      }
    }
    if (cleaned > 0) {
      console.log(`Cleaned up ${cleaned} empty rooms`);
    }
    return cleaned;
  }

  generateRoomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code;
    let attempts = 0;
    
    do {
      code = '';
      for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      attempts++;
    } while (this.rooms.has(code) && attempts < 100);
    
    if (attempts >= 100) {
      throw new Error('Unable to generate unique room code');
    }
    
    return code;
  }
}