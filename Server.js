// server.js
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cookieParser from "cookie-parser";
import { MongoClient } from "mongodb";
import authRoutes from "./routes/auth.js";
import authMiddleware from "./middleware/auth.js";
import cors from "cors";
import { v4 as uuidv4 } from "uuid"; 
import taskRoutes from "./routes/TaskRoutes.js";
import eventRoutes from "./routes/EventRoutes.js";
import progressRoutes from "./routes/ProgressRoutes.js";
// import integrationsRoutes from "./routes/integrations.js";


const app = express();

app.use(cors({
 origin:true,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 200
}));
//  ["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
app.use(express.json());
app.use(cookieParser());




// DB middleware
let db;
MongoClient.connect(process.env.MONGO_URL)
  .then(async (client) => {
    db = client.db(process.env.DB_NAME);
    console.log("MongoDB Connected");

    app.use(express.json());
    app.use(cookieParser());
    app.use((req,res,next) => {
      req.db = db;
      next();   
  })

    // Inject DB to req
    // app.use((req, res, next) => {
    //   req.db = db;
    //   if(!db) return res.status(503).json({ error: "Database not connected" });
    //   console.log(`${req.method} ${req.path}`);
    //   next();
    // }); 

app.get('/api/auth/me', (req, res) => {
  res.json({ user: 'example' });
});



    // Public routes
    app.use("/api/auth", authRoutes);

    // Protected routes (add others here: /events, /tasks, etc.)
   // protects all /api/*
  
    app.use("/api/events", eventRoutes);
    app.use("/api/tasks", taskRoutes);
    app.use("/api/progress", progressRoutes);
    // app.use("/api/integrations", integrationsRoutes);
    app.use("/api", authMiddleware); 
     
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
  })