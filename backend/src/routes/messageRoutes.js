import express from "express";
import Message from "../models/Message.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get chat history by classId
router.get("/:classId", verifyToken, async (req, res) => {
  try {
    const messages = await Message.find({ classId: req.params.classId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: "Error fetching messages" });
  }
});

export default router;
