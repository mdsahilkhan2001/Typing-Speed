import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
  roomCode: { type: String, required: true, unique: true },
  players: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      username: String,
      wpm: Number,
      accuracy: Number,
      finished: { type: Boolean, default: false }
    }
  ],
  status: { type: String, enum: ["waiting", "playing", "finished"], default: "waiting" }
}, { timestamps: true });

export default mongoose.model("Room", roomSchema);
