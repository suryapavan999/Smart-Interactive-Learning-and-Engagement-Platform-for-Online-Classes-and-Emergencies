import express from "express";
import path from 'path';
import fs from 'fs';
import Message from "../models/Message.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { uploadFile, getFileUrl } from "../utils/fileUpload.js";

const router = express.Router();

// Serve uploaded files statically
const uploadsPath = path.join(process.cwd(), 'uploads');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}

// Serve static files from uploads directory
router.use('/uploads', express.static(uploadsPath));

/* 🟢 Get all messages (teacher view) */
router.get("/:classId", verifyToken, async (req, res) => {
  try {
    const messages = await Message.find({ classId: req.params.classId })
      .sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: "Error fetching messages", error });
  }
});

/* 🟢 Mark a message as resolved with resolution details */
router.put("/resolve/:id", verifyToken, uploadFile, async (req, res) => {
  try {
    const { resolutionText } = req.body;
    const userId = req.user.id;
    
    if (!resolutionText) {
      return res.status(400).json({ message: "Resolution text is required" });
    }

    const updateData = {
      status: "resolved",
      resolutionText,
      resolvedBy: userId,
      resolvedAt: new Date()
    };

    // Handle file upload if present
    if (req.file) {
      updateData.resolutionFile = getFileUrl(req, req.file.filename);
    }

    const updated = await Message.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!updated) {
      // Clean up uploaded file if message not found
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(404).json({ message: "Message not found" });
    }

    // Emit socket event for real-time update
    if (req.app.get('io')) {
      req.app.get('io').to(updated.classId).emit('queryResolved', updated);
    }

    res.json({ 
      message: "Query resolved successfully", 
      data: updated 
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    console.error('Error resolving query:', error);
    res.status(500).json({ 
      message: error.message || "Error resolving query", 
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
});

/* 🔁 Get reappeared queries (queries past their reappearAt time) */
router.get("/reappeared/:classId", verifyToken, async (req, res) => {
  try {
    const now = new Date();
    const { status } = req.query;
    
    // Build query based on status filter
    const query = {
      classId: req.params.classId,
      reappearAt: { $lte: now }
    };

    // If status is provided and not 'all', filter by status
    if (status && status !== 'all') {
      query.status = status;
    } else {
      // Default: show unresolved and pending
      query.status = { $in: ['unresolved', 'pending'] };
    }

    const reappearedQueries = await Message.find(query)
      .sort({ 
        status: 1, // Show unresolved first
        reappearAt: -1 // Then sort by reappear time
      })
      .select('-__v')
      .lean();
    
    res.json(reappearedQueries);
  } catch (error) {
    console.error('Error fetching reappeared queries:', error);
    res.status(500).json({ 
      message: "Error fetching reappeared queries", 
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

/* 🔄 Mark reappeared query as pending review */
router.put("/pending/:id", verifyToken, async (req, res) => {
  try {
    const updated = await Message.findByIdAndUpdate(
      req.params.id,
      { 
        status: "pending",
        $unset: { 
          resolutionText: "",
          resolutionFile: "",
          resolvedBy: "",
          resolvedAt: ""
        }
      },
      { new: true }
    );
    
    if (!updated) {
      return res.status(404).json({ message: "Message not found" });
    }

    // Emit socket event for real-time update
    if (req.app.get('io')) {
      req.app.get('io').to(updated.classId).emit('queryPending', updated);
    }

    res.json({ 
      message: "Query marked as pending review", 
      data: updated 
    });
  } catch (error) {
    console.error('Error marking query as pending:', error);
    res.status(500).json({ 
      message: "Error updating status", 
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
});

export default router;
