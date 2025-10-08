import Room from "../models/Room.js";

export const createRoom = async (req, res) => {
  try {
    const { roomCode, username, userId } = req.body;

    const roomExists = await Room.findOne({ roomCode });
    if (roomExists) return res.status(400).json({ message: "Room code already exists" });

    const room = await Room.create({
      roomCode,
      players: [{ userId, username, wpm: 0, accuracy: 0, finished: false }],
      status: "waiting"
    });

    res.status(201).json({ message: "Room created successfully", room });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

export const joinRoom = async (req, res) => {
  try {
    const { roomCode, username, userId } = req.body;

    const room = await Room.findOne({ roomCode });
    if (!room) return res.status(404).json({ message: "Room not found" });

    room.players.push({ userId, username, wpm: 0, accuracy: 0, finished: false });
    await room.save();

    res.status(200).json({ message: "Joined room successfully", room });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
