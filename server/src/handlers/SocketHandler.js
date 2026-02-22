export class SocketHandler {
  constructor(io, roomManager) {
    this.io = io;
    this.roomManager = roomManager;
    this.connectedSockets = new Map();
  }

  initialize() {
    this.io.on('connection', (socket) => {
      console.log(`Socket connected: ${socket.id}`);
      
      // Store socket info
      this.connectedSockets.set(socket.id, {
        id: socket.id,
        joinedAt: new Date(),
        roomId: null
      });

      // Socket event handlers
      socket.on('join-room', (data) => this.handleJoinRoom(socket, data));
      socket.on('leave-room', (data) => this.handleLeaveRoom(socket, data));
      socket.on('game-action', (data) => this.handleGameAction(socket, data));
      socket.on('chat-message', (data) => this.handleChatMessage(socket, data));
      
      socket.on('disconnect', (reason) => {
        console.log(`Socket disconnected: ${socket.id}, reason: ${reason}`);
        this.handleDisconnect(socket);
      });

      // Send initial connection success
      socket.emit('connection-established', {
        socketId: socket.id,
        timestamp: new Date().toISOString()
      });
    });
  }

  handleJoinRoom(socket, data) {
    try {
      const { roomCode, playerName = 'Anonymous' } = data;
      
      if (!roomCode) {
        socket.emit('error', { message: 'Room code is required' });
        return;
      }

      const room = this.roomManager.getRoom(roomCode);
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }

      if (room.players.length >= room.maxPlayers) {
        socket.emit('error', { message: 'Room is full' });
        return;
      }

      // Add player to room
      const player = {
        id: socket.id,
        name: playerName,
        joinedAt: new Date()
      };

      room.players.push(player);
      socket.join(roomCode);
      
      // Update socket info
      const socketInfo = this.connectedSockets.get(socket.id);
      if (socketInfo) {
        socketInfo.roomId = roomCode;
      }

      // Notify room about new player
      this.io.to(roomCode).emit('player-joined', {
        player,
        room: this.sanitizeRoom(room)
      });

      // Send room state to joining player
      socket.emit('room-joined', {
        room: this.sanitizeRoom(room),
        playerId: socket.id
      });

      console.log(`Player ${playerName} (${socket.id}) joined room ${roomCode}`);
    } catch (error) {
      console.error('Error in handleJoinRoom:', error);
      socket.emit('error', { message: 'Failed to join room' });
    }
  }

  handleLeaveRoom(socket, data) {
    try {
      const { roomCode } = data;
      const socketInfo = this.connectedSockets.get(socket.id);
      const currentRoom = socketInfo?.roomId || roomCode;

      if (currentRoom) {
        this.removePlayerFromRoom(socket.id, currentRoom);
        socket.leave(currentRoom);
        
        if (socketInfo) {
          socketInfo.roomId = null;
        }

        socket.emit('room-left', { roomCode: currentRoom });
      }
    } catch (error) {
      console.error('Error in handleLeaveRoom:', error);
    }
  }

  handleGameAction(socket, data) {
    try {
      const { action, payload } = data;
      const socketInfo = this.connectedSockets.get(socket.id);
      const roomId = socketInfo?.roomId;

      if (!roomId) {
        socket.emit('error', { message: 'Not in a room' });
        return;
      }

      const room = this.roomManager.getRoom(roomId);
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }

      // Broadcast game action to all players in room
      this.io.to(roomId).emit('game-action', {
        playerId: socket.id,
        action,
        payload,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('Error in handleGameAction:', error);
      socket.emit('error', { message: 'Failed to process game action' });
    }
  }

  handleChatMessage(socket, data) {
    try {
      const { message } = data;
      const socketInfo = this.connectedSockets.get(socket.id);
      const roomId = socketInfo?.roomId;

      if (!roomId || !message || message.trim().length === 0) {
        return;
      }

      const room = this.roomManager.getRoom(roomId);
      if (!room) {
        return;
      }

      const player = room.players.find(p => p.id === socket.id);
      if (!player) {
        return;
      }

      // Broadcast chat message to room
      this.io.to(roomId).emit('chat-message', {
        playerId: socket.id,
        playerName: player.name,
        message: message.trim(),
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('Error in handleChatMessage:', error);
    }
  }

  handleDisconnect(socket) {
    try {
      const socketInfo = this.connectedSockets.get(socket.id);
      
      if (socketInfo?.roomId) {
        this.removePlayerFromRoom(socket.id, socketInfo.roomId);
      }
      
      this.connectedSockets.delete(socket.id);
    } catch (error) {
      console.error('Error in handleDisconnect:', error);
    }
  }

  removePlayerFromRoom(socketId, roomId) {
    try {
      const room = this.roomManager.getRoom(roomId);
      if (!room) return;

      const playerIndex = room.players.findIndex(p => p.id === socketId);
      if (playerIndex === -1) return;

      const player = room.players[playerIndex];
      room.players.splice(playerIndex, 1);

      // Notify remaining players
      this.io.to(roomId).emit('player-left', {
        player,
        room: this.sanitizeRoom(room)
      });

      // Clean up empty rooms
      if (room.players.length === 0) {
        this.roomManager.deleteRoom(roomId);
        console.log(`Deleted empty room: ${roomId}`);
      }

      console.log(`Player ${player.name} (${socketId}) left room ${roomId}`);
    } catch (error) {
      console.error('Error removing player from room:', error);
    }
  }

  sanitizeRoom(room) {
    // Remove sensitive information before sending to client
    return {
      id: room.id,
      code: room.code,
      isPrivate: room.isPrivate,
      maxPlayers: room.maxPlayers,
      createdAt: room.createdAt,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        joinedAt: p.joinedAt
      }))
    };
  }
}