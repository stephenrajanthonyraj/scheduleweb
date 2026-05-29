//TaskRoutes.js
import express from "express";
import authMiddleware from "../middleware/auth.js"; 
import { v4 as uuidv4 } from "uuid";

const router = express.Router();


router.get("/", authMiddleware, async (req, res) => {
   try { 
  const tasks = await req.db.collection("tasks")
    .find({ user_id: req.user.id })
    .sort({ completed: 1, priority: 1 })  // completed last
    .toArray();
  res.json(tasks);
} catch (err) {
  console.error("Error fetching tasks:", err);
  res.status(500).json({ error: "Failed to fetch tasks" });
}
});

router.post("/", authMiddleware, async (req, res) => {
    try {
  const task = { ...req.body, user_id: req.user.id, id: uuidv4() };
  await req.db.collection("tasks").insertOne(task);
  res.status(201).json(task);
} catch (err) {
  console.error("Error creating task:", err);
  res.status(500).json({ error: "Failed to create task" });
}
});

router.patch("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    await req.db.collection("tasks").updateOne(
      { id, user_id: req.user.id },
      { $set: req.body }
    );
    res.json({ ok: true });
  } catch (err) {
    console.error("Error updating task:", err);
    res.status(500).json({ error: "Failed to update task" });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    await req.db.collection("tasks").deleteOne({ id, user_id: req.user.id });
    res.json({ ok: true });
  } catch (err) {
    console.error("Error deleting task:", err);
    res.status(500).json({ error: "Failed to delete task" });
  }
});

export default router;