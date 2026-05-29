//ProgressRoutes.js
import express from "express";
import authMiddleware from "../middleware/auth.js"; 
import { v4 as uuidv4 } from "uuid";

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  const userId = req.user.id;
  
  // Tasks stats
  const tasks = await req.db.collection("tasks").find({ user_id: userId }).toArray();
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  // Streak (simplified: consecutive days with completed tasks)
  const streak = 0;  // Implement date logic later
  
  // Events
  const now = new Date();
  const events = await req.db.collection("events").find({ user_id: userId }).toArray();
  const totalEvents = events.length;
  const upcomingEvents = events.filter(e => new Date(e.start_time) > now).length;
  
  res.json({
    tasks: { total: totalTasks, completed: completedTasks, completion_rate: completionRate },
    streak,
    events: { total: totalEvents, upcoming: upcomingEvents }
  });
});

export default router;