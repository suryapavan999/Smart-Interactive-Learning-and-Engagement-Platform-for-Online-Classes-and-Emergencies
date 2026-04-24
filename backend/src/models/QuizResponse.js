import mongoose from "mongoose";

const quizResponseSchema = new mongoose.Schema({
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Quiz",
    required: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  studentName: {
    type: String,
    required: true
  },
  selectedOption: {
    type: Number,
    required: true,
    min: 0,
    max: 3
  },
  isCorrect: {
    type: Boolean,
    required: true
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure one response per student per quiz
quizResponseSchema.index({ quizId: 1, studentId: 1 }, { unique: true });

const QuizResponse = mongoose.model("QuizResponse", quizResponseSchema);
export default QuizResponse;
