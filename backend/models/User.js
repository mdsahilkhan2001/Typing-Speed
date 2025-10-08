 import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // hashed
  stats: {
    avgWPM: { type: Number, default: 0 },
    avgAccuracy: { type: Number, default: 0 },
    totalTests: { type: Number, default: 0 }
  }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
