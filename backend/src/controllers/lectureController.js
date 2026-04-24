import Lecture from "../models/Lecture.js";
import fs from "fs";
import path from "path";

// Get all lectures (with optional filtering by classId)
export const getAllLectures = async (req, res) => {
  try {
    const { classId } = req.query;
    const filter = classId ? { classId } : {};
    
    const lectures = await Lecture.find(filter)
      .sort({ createdAt: -1 })
      .lean();
    
    res.status(200).json(lectures);
  } catch (error) {
    console.error("Error fetching lectures:", error);
    res.status(500).json({ message: "Failed to fetch lectures", error: error.message });
  }
};

// Upload a new lecture
export const uploadLecture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No video file uploaded" });
    }

    const { title, description, classId } = req.body;
    
    if (!title || !description) {
      // Clean up uploaded file if validation fails
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: "Title and description are required" });
    }

    // Get user info from JWT token
    const userId = req.user.id;
    const userName = req.user.name || "Unknown Teacher";

    const lecture = new Lecture({
      title,
      description,
      uploadedBy: userId,
      uploadedByName: userName,
      videoUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.filename,
      fileSize: req.file.size,
      classId: classId || "class101"
    });

    await lecture.save();
    
    res.status(201).json({
      message: "Lecture uploaded successfully",
      lecture
    });
  } catch (error) {
    console.error("Error uploading lecture:", error);
    // Clean up uploaded file on error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: "Failed to upload lecture", error: error.message });
  }
};

// Delete a lecture (teacher only)
export const deleteLecture = async (req, res) => {
  try {
    const { id } = req.params;
    const lecture = await Lecture.findById(id);

    if (!lecture) {
      return res.status(404).json({ message: "Lecture not found" });
    }

    // Check if the user is the owner or is a teacher
    if (lecture.uploadedBy.toString() !== req.user.id && req.user.role !== "teacher") {
      return res.status(403).json({ message: "Not authorized to delete this lecture" });
    }

    // Delete the video file from storage
    const filePath = path.join(process.cwd(), "uploads", lecture.fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Lecture.findByIdAndDelete(id);
    
    res.status(200).json({ message: "Lecture deleted successfully" });
  } catch (error) {
    console.error("Error deleting lecture:", error);
    res.status(500).json({ message: "Failed to delete lecture", error: error.message });
  }
};

// Get single lecture by ID
export const getLectureById = async (req, res) => {
  try {
    const { id } = req.params;
    const lecture = await Lecture.findById(id);

    if (!lecture) {
      return res.status(404).json({ message: "Lecture not found" });
    }

    res.status(200).json(lecture);
  } catch (error) {
    console.error("Error fetching lecture:", error);
    res.status(500).json({ message: "Failed to fetch lecture", error: error.message });
  }
};
