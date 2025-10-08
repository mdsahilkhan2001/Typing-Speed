 import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/test", testRoutes);
app.use("/api/room", roomRoutes);

const PORT = process.env.PORT || 5000;

// Create HTTP + WebSocket server
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*" },
});

// Store room data in memory (you might want to use Redis for production)
const rooms = new Map();

// Socket.io connection handler
io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  // Join room
  socket.on("joinRoom", ({ roomCode, username }) => {
    socket.join(roomCode);
    console.log(`${username} joined room ${roomCode}`);
    
    // Initialize room if it doesn't exist
    if (!rooms.has(roomCode)) {
      rooms.set(roomCode, {
        players: [],
        gameState: 'waiting',
        testText: ''
      });
    }
    
    const room = rooms.get(roomCode);
    
    // Add player if not already in room
    const existingPlayer = room.players.find(p => p.username === username);
    if (!existingPlayer) {
      room.players.push({
        username,
        socketId: socket.id,
        wpm: 0,
        accuracy: 100,
        finished: false
      });
    } else {
      // Update socket ID for reconnected player
      existingPlayer.socketId = socket.id;
    }
    
    // Store room info on socket
    socket.roomCode = roomCode;
    socket.username = username;
    
    // Notify room about new player
    io.to(roomCode).emit("message", `${username} joined the room`);
    
    // Send updated player list to all in room
    io.to(roomCode).emit("playersUpdate", room.players);
  });

  // Handle game start
  socket.on("gameStarted", ({ roomCode, text, players }) => {
    console.log(`Game started in room ${roomCode}`);
    const room = rooms.get(roomCode);
    if (room) {
      room.gameState = 'playing';
      room.testText = text;
      
      // Reset all players' stats
      room.players.forEach(player => {
        player.wpm = 0;
        player.accuracy = 100;
        player.finished = false;
      });
      
      io.to(roomCode).emit("gameStarted", { 
        text, 
        players: room.players 
      });
    }
  });

  // Typing progress update
  socket.on("typingProgress", ({ roomCode, username, wpm, accuracy }) => {
    const room = rooms.get(roomCode);
    if (room) {
      const player = room.players.find(p => p.username === username);
      if (player) {
        player.wpm = wpm;
        player.accuracy = accuracy;
      }
    }
    
    io.to(roomCode).emit("progressUpdate", { username, wpm, accuracy });
  });

  // When user finishes test
  socket.on("finishTest", ({ roomCode, username, wpm, accuracy }) => {
    const room = rooms.get(roomCode);
    if (room) {
      const player = room.players.find(p => p.username === username);
      if (player) {
        player.wpm = wpm;
        player.accuracy = accuracy;
        player.finished = true;
      }
      
      // Check if all players finished
      const allFinished = room.players.every(p => p.finished);
      if (allFinished) {
        room.gameState = 'finished';
        io.to(roomCode).emit("gameFinished", { 
          results: room.players.sort((a, b) => b.wpm - a.wpm) 
        });
      }
    }
    
    io.to(roomCode).emit("testFinished", { username, wpm, accuracy });
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
    
    if (socket.roomCode && socket.username) {
      const room = rooms.get(socket.roomCode);
      if (room) {
        // Remove player from room
        room.players = room.players.filter(p => p.socketId !== socket.id);
        
        // Notify remaining players
        io.to(socket.roomCode).emit("message", `${socket.username} left the room`);
        io.to(socket.roomCode).emit("playersUpdate", room.players);
        
        // Clean up empty rooms
        if (room.players.length === 0) {
          rooms.delete(socket.roomCode);
        }
      }
    }
  });
});

// Export rooms for API routes to access
export { rooms };

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});