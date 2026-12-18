import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User, Task } from "./models.js";

const app = express();
app.use(express.json()); // read JSON request bodies

// Send back a login token plus the user's name
const session = (user) => ({
  name: user.name,
  token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" }),
});

// ---------- Register and login ----------
app.post("/api/register", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || String(password).length < 6)
    return res.status(400).json({ message: "Enter name, email and a password of 6+ characters" });
  if (await User.findOne({ email: String(email).trim().toLowerCase() }))
    return res.status(400).json({ message: "This email is already registered" });
  const hash = await bcrypt.hash(String(password), 10);
  const user = await User.create({ name, email, password: hash });
  res.status(201).json(session(user));
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email).trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(String(password), user.password)))
    return res.status(401).json({ message: "Wrong email or password" });
  res.json(session(user));
});

// ---------- Protect the task routes ----------
function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ message: "Please log in again" });
  }
}

// ---------- Tasks (each user sees only their own) ----------
app.get("/api/tasks", auth, async (req, res) => {
  res.json(await Task.find({ user: req.userId }).sort({ _id: -1 }));
});

app.post("/api/tasks", auth, async (req, res) => {
  const { title, deadline } = req.body || {};
  res.status(201).json(await Task.create({ title, deadline, user: req.userId }));
});

app.put("/api/tasks/:id", auth, async (req, res) => {
  const { title, deadline, completed } = req.body || {};
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { title, deadline, completed }, // missing fields are left unchanged
    { new: true, runValidators: true }
  );
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(task);
});

app.delete("/api/tasks/:id", auth, async (req, res) => {
  await Task.deleteOne({ _id: req.params.id, user: req.userId });
  res.status(204).end();
});

// Any error thrown above ends up here
app.use((err, req, res, next) => {
  const bad = ["ValidationError", "CastError"].includes(err.name);
  if (!bad) console.error(err);
  res.status(bad ? 400 : 500).json({ message: bad ? "Invalid input" : "Server error" });
});

await mongoose.connect(process.env.MONGO_URI);
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
