import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema({
  index: { type: Number, required: true },
  selectedOption: { type: Number, required: true },
  correctOption: { type: Number, required: true },
  isCorrect: { type: Boolean, required: true }
}, { _id: false });

const quizResultSchema = new mongoose.Schema({
  classId: { type: String, required: true },
  quizSessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'QuizSession', required: true },
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  totalMarks: { type: Number, required: true },
  correctCount: { type: Number, required: true },
  answers: { type: [answerSchema], default: [] },
  submittedAt: { type: Date, default: Date.now }
});

quizResultSchema.index({ quizSessionId: 1, studentId: 1 }, { unique: true });

const QuizResult = mongoose.model('QuizResult', quizResultSchema);
export default QuizResult;
