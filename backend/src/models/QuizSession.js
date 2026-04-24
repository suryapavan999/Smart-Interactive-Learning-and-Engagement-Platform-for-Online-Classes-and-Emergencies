import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: {
    type: [String],
    required: true,
    validate: [arr => arr.length === 4, 'Must have exactly 4 options']
  },
  correctOption: { type: Number, required: true, min: 0, max: 3 },
  explanation: { type: String, default: "" },
  duration: { type: Number, default: 30 }
}, { _id: false });

const quizSessionSchema = new mongoose.Schema({
  classId: { type: String, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  questions: { type: [questionSchema], validate: [arr => arr.length > 0 && arr.length <= 10, 'Questions must be 1-10'] },
  mode: { type: String, enum: ['all', 'sequential'], default: 'all' },
  totalDuration: { type: Number, default: 0 }, // seconds; 0 means sum of per-question durations
  isActive: { type: Boolean, default: true },
  startAt: { type: Date, default: Date.now },
  endAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

const QuizSession = mongoose.model('QuizSession', quizSessionSchema);
export default QuizSession;
