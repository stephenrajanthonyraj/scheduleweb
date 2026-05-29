// routes/auth.js
import express from "express";
import { hashPassword, createToken, verifyPassword } from "../utils/auth.js";
import { v4 as uuidv4 } from "uuid";
import  authMiddleware  from "../middleware/auth.js";

const router = express.Router();

// LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = await req.db.collection("users").findOne({ email });
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  if (!verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  res.cookie(
    "access_token",
    createToken(user.id, user.email, "access"),
    { httpOnly: true, secure: process.env.NODE_ENV === "production" }
  );

  return res.json({ ok: true, user: { id: user.id, email: user.email } });
});

// REGISTER
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ error: "Name, email, and password required" });
  }

  const existing = await req.db.collection("users").findOne({ email });
  if (existing) {
    return res
      .status(400)
      .json({ error: "User with that email already exists" });
  }

  const uid = uuidv4();

  await req.db.collection("users").insertOne({
    id: uid,
    name,
    email,
    password_hash: hashPassword(password),
    created_at: new Date(),
  });

  res.cookie(
    "access_token",
    createToken(uid, email, "access"),
    { httpOnly: true, secure: process.env.NODE_ENV === "production" }
  );

  return res.status(201).json({ id: uid });
});

// LOGOUT
router.post("/logout", (req, res) => {
  res.clearCookie("access_token", { httpOnly: true });
  res.json({ ok: true });
});

// Current user
router.get("/me", authMiddleware, async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
  const user = await req.db.collection("users").findOne({ id:req.user.id });
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json({
    ok: true,
    data: {
      id: user.id,
      email: user.email,
      role: "User",
      name: user.name,
    },
  });
} catch (err) {
    console.error("Error fetching user in /me:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;