//EventRoutes.js
import express from "express";
import authMiddleware from "../middleware/auth.js";
import { v4 as uuidv4 } from "uuid";



const router = express.Router();


router.get("/", authMiddleware, async (req, res) => {
    try{
    const { start, end } = req.query;
    if (!start || !end) 
        return res.status(400).json({ error: "start/end required" });
    const events = await req.db.collection("events")
        .find({
            user_id: req.user.id,
            start_time: { $gte: new Date(start), $lte: new Date(end) }
        })
        .toArray();
    res.json(events);
    } catch (err) {
        console.error("Error fetching events:", err);
        res.status(500).json({ error: "Failed to fetch events" });
    }
});

router.post("/", authMiddleware, async (req, res) => {
    try {
        const event = { ...req.body, user_id: req.user.id, id: uuidv4() };
        await req.db.collection("events").insertOne(event);
        res.status(201).json(event);
    } catch (err) {
        console.error("Error creating event:", err);
        res.status(500).json({ error: "Failed to create event" });
    }
});

router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        await req.db.collection("events").updateOne(
            { id, user_id: req.user.id },
            { $set: req.body }
        );
        res.json({ ok: true });
    } catch (err) {
        console.error("Error updating event:", err);
        res.status(500).json({ error: "Failed to update event" });
    }
});

router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        await req.db.collection("events").deleteOne({ id, user_id: req.user.id });
        res.json({ ok: true });
    } catch (err) {
        console.error("Error deleting event:", err);
        res.status(500).json({ error: "Failed to delete event" });
    }
});

export default router;