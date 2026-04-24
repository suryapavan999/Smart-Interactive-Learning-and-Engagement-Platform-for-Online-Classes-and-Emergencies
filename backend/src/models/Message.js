import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  classId: {
    type: String,
    required: true
  },
  senderId: {
    type: String,
    required: true
  },
  senderName: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ["unresolved", "resolved", "pending"],
    default: "unresolved"
  },
  // Resolution details
  resolutionText: {
    type: String,
    default: ""
  },
  resolutionFile: {
    type: String, // URL to the uploaded file
    default: ""
  },
  resolvedBy: {
    type: String, // User ID of the teacher who resolved it
    default: ""
  },
  resolvedAt: {
    type: Date
  },
  // Reappearance tracking
  reappearAt: {
    type: Date,
    default: () => new Date(Date.now() + 20 * 60 * 1000) // 20 mins later
  },
  lastReminderAt: {
    type: Date
  },
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
messageSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

const Message = mongoose.model("Message", messageSchema);
export default Message;
