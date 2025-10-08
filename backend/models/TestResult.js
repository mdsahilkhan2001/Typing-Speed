  import mongoose from "mongoose";

const testResultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  mode: { type: String, enum: ["single", "multiplayer"], default: "single" },
  wpm: Number,
  accuracy: Number,
  errors: Number,
  timeTaken: Number,
  textSample: String,
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room" }
}, { timestamps: true, collection: "typing" }); // <-- set collection name explicitly

export default mongoose.model("TestResult", testResultSchema);
