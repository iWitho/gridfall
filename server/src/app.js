import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { SocketHandler } from './handlers/SocketHandler.js';
import { RoomManager } from './managers/RoomManager.js';

// ES modules compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);

// Initialize managers
const roomManager = new RoomManager();

// CORS configuration
const corsOrigins = process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000', 'http://localhost:9002'];
const corsOptions = {
  origin: corsOrigins,
  credentials: true,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

// Middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false // Needed for Socket.IO
}));
app.use(cors(corsOptions));
app.use(compression());
app.use(express.json({ limit: process.env.MAX_HTTP_BUFFER_SIZE || '1mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API routes
app.get('/api/rooms', (req, res) => {
  const rooms = roomManager.getPublicRooms();
  res.json({ rooms });
});

app.post('/api/rooms', (req, res) => {
  const { isPrivate = false, maxPlayers = 2 } = req.body;
  const room = roomManager.createRoom({ isPrivate, maxPlayers });
  res.json({ room });
});

// Socket.IO setup
const io = new Server(server, {
  cors: corsOptions,
  pingTimeout: parseInt(process.env.SOCKET_PING_TIMEOUT || '60000'),
  pingInterval: parseInt(process.env.SOCKET_PING_INTERVAL || '25000'),
  maxHttpBufferSize: parseInt(process.env.MAX_HTTP_BUFFER_SIZE || '1048576'), // 1MB
  transports: ['websocket', 'polling']
});

// Initialize Socket.IO handlers
const socketHandler = new SocketHandler(io, roomManager);
socketHandler.initialize();

// Error handling
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Tactics Grid server running on port ${PORT}`);
  console.log(`📱 Client URL: ${corsOrigins[0]}`);
  console.log(`🔒 Environment: ${process.env.NODE_ENV || 'development'}`);
});