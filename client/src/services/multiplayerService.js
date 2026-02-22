import { io } from 'socket.io-client';

class MultiplayerService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.roomCode = null;
    this.playerId = null;
  }

  connect(serverUrl = 'http://localhost:5000') {
    if (this.socket) {
      this.socket.disconnect();
    }

    this.socket = io(serverUrl, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    return new Promise((resolve, reject) => {
      this.socket.on('connect', () => {
        console.log('Connected to multiplayer server');
        this.isConnected = true;
        resolve();
      });

      this.socket.on('connect_error', (error) => {
        console.error('Connection failed:', error);
        this.isConnected = false;
        reject(error);
      });

      this.socket.on('disconnect', (reason) => {
        console.log('Disconnected from server:', reason);
        this.isConnected = false;
      });

      this.socket.on('connection-established', (data) => {
        this.playerId = data.socketId;
        console.log('Connection established. Player ID:', this.playerId);
      });
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnected = false;
    this.roomCode = null;
    this.playerId = null;
  }

  createRoom(options = {}) {
    return fetch('/api/rooms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(options),
    }).then(response => response.json());
  }

  getPublicRooms() {
    return fetch('/api/rooms')
      .then(response => response.json())
      .then(data => data.rooms);
  }

  joinRoom(roomCode, playerName = 'Anonymous') {
    if (!this.socket || !this.isConnected) {
      throw new Error('Not connected to server');
    }

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Join room timeout'));
      }, 10000);

      this.socket.once('room-joined', (data) => {
        clearTimeout(timeout);
        this.roomCode = roomCode;
        resolve(data);
      });

      this.socket.once('error', (error) => {
        clearTimeout(timeout);
        reject(new Error(error.message));
      });

      this.socket.emit('join-room', { roomCode, playerName });
    });
  }

  leaveRoom() {
    if (!this.socket || !this.roomCode) {
      return;
    }

    this.socket.emit('leave-room', { roomCode: this.roomCode });
    this.roomCode = null;
  }

  sendGameAction(action, payload) {
    if (!this.socket || !this.isConnected) {
      throw new Error('Not connected to server');
    }

    this.socket.emit('game-action', { action, payload });
  }

  sendChatMessage(message) {
    if (!this.socket || !this.isConnected) {
      throw new Error('Not connected to server');
    }

    this.socket.emit('chat-message', { message });
  }

  onPlayerJoined(callback) {
    if (this.socket) {
      this.socket.on('player-joined', callback);
    }
  }

  onPlayerLeft(callback) {
    if (this.socket) {
      this.socket.on('player-left', callback);
    }
  }

  onGameAction(callback) {
    if (this.socket) {
      this.socket.on('game-action', callback);
    }
  }

  onChatMessage(callback) {
    if (this.socket) {
      this.socket.on('chat-message', callback);
    }
  }

  onError(callback) {
    if (this.socket) {
      this.socket.on('error', callback);
    }
  }

  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }
}

// Export a singleton instance
export const multiplayerService = new MultiplayerService();
export default multiplayerService;