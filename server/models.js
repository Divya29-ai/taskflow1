import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }, // stored as a hash, never plain text
});

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true },
  deadline: { type: String, default: "" }, // "YYYY-MM-DD"
  completed: { type: Boolean, default: false },
});

export const User = mongoose.model("User", userSchema);
export const Task = mongoose.model("Task", taskSchema);
