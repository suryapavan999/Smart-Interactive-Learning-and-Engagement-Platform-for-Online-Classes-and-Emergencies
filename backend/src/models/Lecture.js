import mongoose from "mongoose";

const lectureSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  uploadedByName: {
    type: String,
    required: true
  },
  videoUrl: {
    type: String,
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  duration: {
    type: Number, // in seconds
    default: 0
  },
  classId: {
    type: String,
    default: "class101"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Lecture = mongoose.model("Lecture", lectureSchema);
export default Lecture;
