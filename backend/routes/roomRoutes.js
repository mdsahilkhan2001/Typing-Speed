 import express from "express";
import { rooms } from "../server.js"; // Import the rooms Map

const router = express.Router();

// Sample test texts
const testTexts = [
  "The quick brown fox jumps over the lazy dog. This pangram contains all letters of the alphabet and is commonly used for typing practice.",
  "Technology has revolutionized the way we communicate, work, and live. From smartphones to artificial intelligence, innovation continues to shape our future.",
  "Reading books expands your vocabulary, improves concentration, and enhances critical thinking skills. It's a wonderful way to escape into different worlds.",
  "Healthy eating habits include consuming plenty of fruits, vegetables, whole grains, and lean proteins while limiting processed foods and sugary drinks.",
  "Climate change is one of the most pressing issues of our time. It requires global cooperation and immediate action to protect our planet for future generations."
];

// Create room
router.post("/create", (req, res) => {
  try {
    const { roomCode, username } = req.body;
    
    if (!roomCode || !username) {
      return res.status(400).json({ message: "Room code and username are required" });
    }
    
    // Check if room already exists
    if (rooms.has(roomCode)) {
      return res.status(409).json({ message: "Room already exists" });
    }
    
    // Create new room
    rooms.set(roomCode, {
      players: [{
        username,
        wpm: 0,
        accuracy: 100,
        finished: false,
        isHost: true
      }],
      gameState: 'waiting',
      testText: '',
      createdAt: new Date()
    });
    
    console.log(`Room ${roomCode} created by ${username}`);
    
    res.status(201).json({ 
      message: "Room created successfully",
      roomCode,
      isHost: true
    });
    
  } catch (error) {
    console.error("Create room error:", error);
    res.status(500).json({ message: "Failed to create room" });
  }
});

// Join room
router.post("/join", (req, res) => {
  try {
    const { roomCode, username } = req.body;
    
    if (!roomCode || !username) {
      return res.status(400).json({ message: "Room code and username are required" });
    }
    
    const room = rooms.get(roomCode);
    
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }
    
    // Check if username already exists in room
    const existingPlayer = room.players.find(p => p.username === username);
    if (existingPlayer) {
      return res.status(409).json({ message: "Username already taken in this room" });
    }
    
    // Add player to room
    room.players.push({
      username,
      wpm: 0,
      accuracy: 100,
      finished: false,
      isHost: false
    });
    
    console.log(`${username} joined room ${roomCode}`);
    
    res.status(200).json({ 
      message: "Joined room successfully",
      roomCode,
      players: room.players,
      gameState: room.gameState
    });
    
  } catch (error) {
    console.error("Join room error:", error);
    res.status(500).json({ message: "Failed to join room" });
  }
});

// Start game
router.post("/start-game", (req, res) => {
  try {
    const { roomCode } = req.body;
    
    if (!roomCode) {
      return res.status(400).json({ message: "Room code is required" });
    }
    
    const room = rooms.get(roomCode);
    
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }
    
    if (room.gameState === 'playing') {
      return res.status(400).json({ message: "Game already in progress" });
    }
    
    // Get random test text
    const randomText = testTexts[Math.floor(Math.random() * testTexts.length)];
    room.testText = randomText;
    room.gameState = 'playing';
    
    // Reset all players
    room.players.forEach(player => {
      player.wpm = 0;
      player.accuracy = 100;
      player.finished = false;
    });
    
    console.log(`Game started in room ${roomCode}`);
    
    res.status(200).json({ 
      message: "Game started",
      testText: randomText
    });
    
  } catch (error) {
    console.error("Start game error:", error);
    res.status(500).json({ message: "Failed to start game" });
  }
});

// Get room info
router.get("/:roomCode", (req, res) => {
  try {
    const { roomCode } = req.params;
    
    const room = rooms.get(roomCode);
    
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }
    
    res.status(200).json({
      roomCode,
      players: room.players,
      gameState: room.gameState,
      playerCount: room.players.length
    });
    
  } catch (error) {
    console.error("Get room error:", error);
    res.status(500).json({ message: "Failed to get room info" });
  }
});

// Leave room (optional - handled by socket disconnect)
router.post("/leave", (req, res) => {
  try {
    const { roomCode, username } = req.body;
    
    const room = rooms.get(roomCode);
    
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }
    
    // Remove player
    room.players = room.players.filter(p => p.username !== username);
    
    // Delete room if empty
    if (room.players.length === 0) {
      rooms.delete(roomCode);
    }
    
    res.status(200).json({ message: "Left room successfully" });
    
  } catch (error) {
    console.error("Leave room error:", error);
    res.status(500).json({ message: "Failed to leave room" });
  }
});

export default router;