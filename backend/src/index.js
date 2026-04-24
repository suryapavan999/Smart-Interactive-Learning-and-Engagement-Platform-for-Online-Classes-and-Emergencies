import express from "express";
import http from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import cron from "node-cron";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import authRoutes from "./routes/authRoutes.js";
import Message from "./models/Message.js";
import messageRoutes from "./routes/messageRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import lectureRoutes from "./routes/lectureRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import classRoutes from "./routes/classRoutes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(express.json());
app.use(cors());

// Serve static files from the uploads directory
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/lectures", lectureRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/class", classRoutes);

// Basic test route
app.get("/", (req, res) => res.send("FocusED+ backend running ✅"));

// Connect to MongoDB
let isConnected = false;

mongoose.connect(process.env.MONGO_URI, {
  serverSelectionTimeoutMS: 5000, // 5 second timeout
  socketTimeoutMS: 5000,
  connectTimeoutMS: 5000,
})
  .then(() => {
    console.log("✅ MongoDB Connected");
    isConnected = true;
    global.isConnected = isConnected;
  })
  .catch(err => {
    console.error("❌ MongoDB Connection Error:", err.message);
    console.log("🔄 Running in demo mode without database");
    isConnected = false;
    global.isConnected = isConnected;
  });

// Listen for connection events
mongoose.connection.on('connected', () => {
  console.log('📊 MongoDB connected');
  isConnected = true;
  global.isConnected = isConnected;
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err.message);
  isConnected = false;
  global.isConnected = isConnected;
});

mongoose.connection.on('disconnected', () => {
  console.log('📴 MongoDB disconnected');
  isConnected = false;
  global.isConnected = isConnected;
});

// Make connection status available globally
global.isConnected = isConnected;

// Make io accessible in routes
app.set('io', io);

// Socket.io setup
io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  // join a classroom
  socket.on("joinClass", (classId) => {
    socket.join(classId);
    console.log(`👥 User joined class: ${classId}`);
  });

  // send message
  socket.on("sendMessage", async (data) => {
    try {
      const { classId, senderId, senderName, text } = data;

      // Save to DB
      const newMsg = new Message({ classId, senderId, senderName, text });
      await newMsg.save();

      // Emit message to all in same class
      io.to(classId).emit("receiveMessage", newMsg);
    } catch (err) {
      console.error("❌ Error sending message:", err);
    }
  });

  // Query resolution events
  socket.on("queryResolved", (data) => {
    try {
      const { classId, query } = data;
      console.log(`✅ Query resolved: ${query._id}`);
      // Broadcast to all clients in the class
      io.to(classId).emit('queryResolved', query);
    } catch (err) {
      console.error('❌ Error handling query resolution:', err);
    }
  });

  socket.on("queryPending", (data) => {
    try {
      const { classId, query } = data;
      console.log(`🔄 Query marked as pending: ${query._id}`);
      // Broadcast to all clients in the class
      io.to(classId).emit('queryPending', query);
    } catch (err) {
      console.error('❌ Error handling query pending status:', err);
    }
  });

  // Quiz events
  socket.on("sendQuiz", (data) => {
    try {
      const { classId, quiz } = data;
      console.log(`🧩 Quiz sent to class ${classId}:`, quiz.question);
      // Broadcast quiz to all students in the class
      io.to(classId).emit("receiveQuiz", quiz);
    } catch (err) {
      console.error("❌ Error sending quiz:", err);
    }
  });

  socket.on("submitAnswer", (data) => {
    try {
      const { classId, studentName, quizId } = data;
      console.log(`✅ ${studentName} submitted answer for quiz ${quizId}`);
      // Notify teacher about submission
      io.to(classId).emit("quizSubmission", {
        studentName,
        quizId,
        timestamp: new Date()
      });
    } catch (err) {
      console.error("❌ Error handling quiz submission:", err);
    }
  });

  socket.on("quizResultUpdate", (data) => {
    try {
      const { classId, results } = data;
      // Broadcast updated results to teacher
      io.to(classId).emit("updateQuizResults", results);
    } catch (err) {
      console.error("❌ Error updating quiz results:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
  });
});

// Cron job (runs every 5 minutes)
cron.schedule("*/5 * * * *", async () => {
  try {
    if (!isConnected) {
      console.log("⚠️  Skipping cron job: Database not connected");
      return;
    }

    console.log("⏰ Checking for unresolved queries...");
    const now = new Date();

    // Find messages that need to reappear and haven't been resolved or pending
    const dueMessages = await Message.find({
      status: "unresolved",
      reappearAt: { $lte: now },
      $or: [
        { lastReminderAt: { $exists: false } },
        { lastReminderAt: { $lt: new Date(now - 60 * 60 * 1000) } } // At least 1 hour between reminders
      ]
    });

    console.log(`Found ${dueMessages.length} queries to remind about`);

    for (const msg of dueMessages) {
      try {
        // Update last reminder time
        await Message.findByIdAndUpdate(msg._id, { 
          lastReminderAt: now 
        });

        // Emit to dedicated reappeared queries channel
        io.to(msg.classId).emit("queryReappeared", {
          ...msg.toObject(),
          isNewAppearance: !msg.lastReminderAt
        });
        
        console.log(`🔁 Reappeared query: ${msg.text.substring(0, 50)}...`);
      } catch (err) {
        console.error(`Error processing query ${msg._id}:`, err);
      }
    }
  } catch (err) {
    console.error('❌ Error in cron job:', err);
  }
});

server.listen(process.env.PORT, () =>
  console.log(`🚀 Server running on port ${process.env.PORT}`)
);
