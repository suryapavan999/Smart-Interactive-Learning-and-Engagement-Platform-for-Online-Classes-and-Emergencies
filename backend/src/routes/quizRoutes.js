import express from "express";
import Quiz from "../models/Quiz.js";
import QuizResponse from "../models/QuizResponse.js";
import QuizSession from "../models/QuizSession.js";
import QuizResult from "../models/QuizResult.js";

const router = express.Router();

// Create a new quiz (Teacher only)
router.post("/create", async (req, res) => {
  try {
    const { question, options, correctOption, explanation, classId, createdBy, duration } = req.body;

    if (!question || !options || correctOption === undefined || !classId || !createdBy) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (options.length !== 4) {
      return res.status(400).json({ error: "Must provide exactly 4 options" });
    }

    if (correctOption < 0 || correctOption > 3) {
      return res.status(400).json({ error: "correctOption must be between 0 and 3" });
    }

    const quiz = new Quiz({
      question,
      options,
      correctOption,
      explanation: explanation || "",
      classId,
      createdBy,
      duration: duration || 30,
      expiresAt: new Date(Date.now() + (duration || 30) * 1000 + 30000) // duration + 30 sec buffer
    });

    await quiz.save();
    res.status(201).json(quiz);
  } catch (error) {
    console.error("Error creating quiz:", error);
    res.status(500).json({ error: "Failed to create quiz" });
  }
});

// Get quiz history for a student across sessions
router.get("/results/student/:classId", async (req, res) => {
  try {
    const { classId } = req.params;
    const { studentId } = req.query;

    if (!studentId) {
      return res.status(400).json({ error: "studentId is required" });
    }

    const results = await QuizResult.find({ classId, studentId }).sort({ submittedAt: -1 }).lean();

    // Normalize payload to include percentage
    const items = results.map(r => ({
      _id: r._id,
      quizSessionId: r.quizSessionId,
      totalMarks: r.totalMarks,
      correctCount: r.correctCount,
      totalQuestions: r.answers?.length || 0,
      submittedAt: r.submittedAt,
      percent: (r.answers && r.answers.length) ? Number(((r.correctCount / r.answers.length) * 100).toFixed(2)) : 0
    }));

    return res.json({ results: items });
  } catch (error) {
    console.error("Error fetching student quiz history:", error);
    return res.status(500).json({ error: "Failed to fetch quiz history" });
  }
});

// Get all quizzes for a class
router.get("/:classId", async (req, res) => {
  try {
    const { classId } = req.params;
    const quizzes = await Quiz.find({ classId }).sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (error) {
    console.error("Error fetching quizzes:", error);
    res.status(500).json({ error: "Failed to fetch quizzes" });
  }
});

// Submit a quiz response (Student)
router.post("/submit", async (req, res) => {
  try {
    const { quizId, studentId, studentName, selectedOption } = req.body;

    if (!quizId || !studentId || !studentName || selectedOption === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Find the quiz
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ error: "Quiz not found" });
    }

    // Check if already submitted
    const existing = await QuizResponse.findOne({ quizId, studentId });
    if (existing) {
      return res.status(400).json({ error: "Already submitted" });
    }

    // Check if correct
    const isCorrect = selectedOption === quiz.correctOption;

    const response = new QuizResponse({
      quizId,
      studentId,
      studentName,
      selectedOption,
      isCorrect
    });

    await response.save();

    // Return feedback
    res.status(201).json({
      isCorrect,
      correctOption: quiz.correctOption,
      explanation: quiz.explanation
    });
  } catch (error) {
    console.error("Error submitting quiz response:", error);
    res.status(500).json({ error: "Failed to submit response" });
  }
});

// Get quiz results/analytics (Teacher)
router.get("/results/:quizId", async (req, res) => {
  try {
    const { quizId } = req.params;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ error: "Quiz not found" });
    }

    const responses = await QuizResponse.find({ quizId });

    const totalResponses = responses.length;
    const correctResponses = responses.filter(r => r.isCorrect).length;
    const accuracy = totalResponses > 0 ? (correctResponses / totalResponses) * 100 : 0;

    // Option distribution
    const optionDistribution = [0, 0, 0, 0];
    responses.forEach(r => {
      if (r.selectedOption >= 0 && r.selectedOption <= 3) {
        optionDistribution[r.selectedOption]++;
      }
    });

    res.json({
      quiz,
      totalResponses,
      correctResponses,
      accuracy: accuracy.toFixed(2),
      optionDistribution,
      responses
    });
  } catch (error) {
    console.error("Error fetching quiz results:", error);
    res.status(500).json({ error: "Failed to fetch results" });
  }
});

// Get active quiz for a class
router.get("/active/:classId", async (req, res) => {
  try {
    const { classId } = req.params;
    const now = new Date();

    const activeQuiz = await Quiz.findOne({
      classId,
      isActive: true,
      expiresAt: { $gt: now }
    }).sort({ createdAt: -1 });

    if (!activeQuiz) {
      return res.json({ activeQuiz: null });
    }

    res.json({ activeQuiz });
  } catch (error) {
    console.error("Error fetching active quiz:", error);
    res.status(500).json({ error: "Failed to fetch active quiz" });
  }
});

// Deactivate a quiz
router.put("/deactivate/:quizId", async (req, res) => {
  try {
    const { quizId } = req.params;
    const quiz = await Quiz.findByIdAndUpdate(
      quizId,
      { isActive: false },
      { new: true }
    );

    if (!quiz) {
      return res.status(404).json({ error: "Quiz not found" });
    }

    res.json(quiz);
  } catch (error) {
    console.error("Error deactivating quiz:", error);
    res.status(500).json({ error: "Failed to deactivate quiz" });
  }
});

/* =========================
   Multi-Quiz Session APIs
   ========================= */

// Create a multi-quiz session (Teacher)
router.post("/session/create", async (req, res) => {
  try {
    const { classId, createdBy, questions, mode = 'all', totalDuration = 0 } = req.body;

    if (!classId || !createdBy || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: "classId, createdBy, and questions are required" });
    }

    if (questions.length > 10) {
      return res.status(400).json({ error: "Maximum 10 questions allowed" });
    }

    // Validate each question
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question || !Array.isArray(q.options) || q.options.length !== 4 || q.correctOption === undefined) {
        return res.status(400).json({ error: `Invalid question at index ${i}` });
      }
      if (q.correctOption < 0 || q.correctOption > 3) {
        return res.status(400).json({ error: `correctOption must be 0-3 at index ${i}` });
      }
    }

    // Deactivate any previous active session for this class
    await QuizSession.updateMany({ classId, isActive: true }, { $set: { isActive: false, endAt: new Date() } });

    // Calculate total duration if not provided
    const computedTotal = totalDuration > 0 ? totalDuration : questions.reduce((sum, q) => sum + (q.duration || 30), 0);

    const session = new QuizSession({
      classId,
      createdBy,
      questions: questions.map(q => ({
        question: q.question,
        options: q.options,
        correctOption: q.correctOption,
        explanation: q.explanation || "",
        duration: q.duration || 30
      })),
      mode,
      totalDuration: computedTotal,
      isActive: true,
      startAt: new Date(),
      endAt: new Date(Date.now() + computedTotal * 1000)
    });

    await session.save();

    // Notify class via Socket.io (send sanitized payload)
    if (req.app.get('io')) {
      const io = req.app.get('io');
      io.to(classId).emit('quizSessionStarted', {
        sessionId: session._id,
        classId: session.classId,
        mode: session.mode,
        totalDuration: session.totalDuration,
        startAt: session.startAt,
        endAt: session.endAt,
        questions: session.questions.map((q, idx) => ({ index: idx, question: q.question, options: q.options, duration: q.duration }))
      });
    }

    return res.status(201).json({
      message: "Quiz session created",
      sessionId: session._id
    });
  } catch (error) {
    console.error("Error creating quiz session:", error);
    return res.status(500).json({ error: "Failed to create session" });
  }
});

// Get active session for a class (sanitized for students)
router.get("/session/:classId", async (req, res) => {
  try {
    const { classId } = req.params;
    const now = new Date();

    const session = await QuizSession.findOne({ classId, isActive: true, endAt: { $gt: now } })
      .sort({ startAt: -1 });

    if (!session) {
      return res.json({ session: null });
    }

    const remaining = Math.max(0, Math.floor((new Date(session.endAt).getTime() - now.getTime()) / 1000));

    return res.json({
      session: {
        sessionId: session._id,
        classId: session.classId,
        mode: session.mode,
        totalDuration: session.totalDuration,
        startAt: session.startAt,
        endAt: session.endAt,
        remaining,
        questions: session.questions.map((q, idx) => ({ index: idx, question: q.question, options: q.options, duration: q.duration }))
      }
    });
  } catch (error) {
    console.error("Error fetching active session:", error);
    return res.status(500).json({ error: "Failed to fetch active session" });
  }
});

// Submit quiz session results (auto-grade)
router.post("/session/submit", async (req, res) => {
  try {
    const { quizSessionId, classId, studentId, studentName, answers } = req.body;

    if (!quizSessionId || !classId || !studentId || !studentName || !Array.isArray(answers)) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const session = await QuizSession.findById(quizSessionId);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    // Ensure answer length matches questions
    const normalized = session.questions.map((q, idx) => {
      const sel = answers[idx];
      const selected = (sel === null || sel === undefined) ? -1 : Number(sel);
      const isCorrect = selected === q.correctOption;
      return {
        index: idx,
        selectedOption: selected,
        correctOption: q.correctOption,
        isCorrect
      };
    });

    const correctCount = normalized.filter(a => a.isCorrect).length;
    const totalMarks = correctCount; // 1 mark per correct

    const payload = {
      classId,
      quizSessionId,
      studentId,
      studentName,
      totalMarks,
      correctCount,
      answers: normalized
    };

    // Upsert to avoid duplicates
    const result = await QuizResult.findOneAndUpdate(
      { quizSessionId, studentId },
      payload,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    // Notify teacher about latest results
    if (req.app.get('io')) {
      req.app.get('io').to(classId).emit('updateQuizResults', {
        studentName,
        totalMarks,
        correctCount,
        totalQuestions: session.questions.length,
        submittedAt: new Date()
      });
    }

    return res.status(201).json({
      message: "Submission recorded",
      summary: {
        totalMarks,
        correctCount,
        totalQuestions: session.questions.length,
        answers: normalized
      }
    });
  } catch (error) {
    console.error("Error submitting session results:", error);
    return res.status(500).json({ error: "Failed to submit results" });
  }
});

// Get session results for a class (Teacher)
router.get("/session/results/:classId", async (req, res) => {
  try {
    const { classId } = req.params;
    const { sessionId } = req.query;

    let session;
    if (sessionId) {
      session = await QuizSession.findById(sessionId);
    } else {
      session = await QuizSession.findOne({ classId }).sort({ startAt: -1 });
    }

    if (!session) {
      return res.json({ results: [], summary: null });
    }

    const results = await QuizResult.find({ quizSessionId: session._id }).sort({ totalMarks: -1, submittedAt: 1 });

    const totalStudents = results.length;
    const avgScore = totalStudents ? (results.reduce((s, r) => s + r.totalMarks, 0) / totalStudents) : 0;

    const summary = {
      sessionId: session._id,
      classId: session.classId,
      totalQuestions: session.questions.length,
      totalSubmissions: totalStudents,
      averageScore: Number(avgScore.toFixed(2)),
      topPerformers: results.slice(0, 5).map(r => ({ studentName: r.studentName, totalMarks: r.totalMarks }))
    };

    return res.json({ results, summary });
  } catch (error) {
    console.error("Error fetching session results:", error);
    return res.status(500).json({ error: "Failed to fetch session results" });
  }
});

router.get("/session/list/:classId", async (req, res) => {
  try {
    const { classId } = req.params;
    const limit = Number(req.query.limit) || 20;

    const sessions = await QuizSession.find({ classId }).sort({ startAt: -1 }).limit(limit).lean();
    const sessionIds = sessions.map((s) => s._id);

    let countsMap = {};
    if (sessionIds.length) {
      const counts = await QuizResult.aggregate([
        { $match: { quizSessionId: { $in: sessionIds } } },
        { $group: { _id: "$quizSessionId", totalSubmissions: { $sum: 1 }, averageScore: { $avg: "$totalMarks" } } },
      ]);
      countsMap = counts.reduce((acc, c) => {
        acc[c._id.toString()] = {
          totalSubmissions: c.totalSubmissions,
          averageScore: Number(((c.averageScore || 0)).toFixed(2)),
        };
        return acc;
      }, {});
    }

    const items = sessions.map((s) => ({
      sessionId: s._id,
      classId: s.classId,
      startAt: s.startAt,
      endAt: s.endAt,
      isActive: s.isActive,
      mode: s.mode,
      totalDuration: s.totalDuration,
      totalQuestions: (s.questions && s.questions.length) || 0,
      totalSubmissions: (countsMap[s._id.toString()] && countsMap[s._id.toString()].totalSubmissions) || 0,
      averageScore: (countsMap[s._id.toString()] && countsMap[s._id.toString()].averageScore) || 0,
    }));

    return res.json({ sessions: items });
  } catch (error) {
    console.error("Error listing sessions:", error);
    return res.status(500).json({ error: "Failed to list sessions" });
  }
});

router.put("/session/end/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = await QuizSession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }
    if (!session.isActive) {
      return res.json({ message: "Already ended", sessionId });
    }
    session.isActive = false;
    session.endAt = new Date();
    await session.save();

    if (req.app.get('io')) {
      req.app.get('io').to(session.classId).emit('quizSessionEnded', { sessionId: session._id, endAt: session.endAt });
    }

    return res.json({ message: "Session ended", sessionId: session._id, endAt: session.endAt });
  } catch (error) {
    console.error("Error ending session:", error);
    return res.status(500).json({ error: "Failed to end session" });
  }
});

// Get a single student's quiz result by resultId (includes answers)
router.get("/result/:resultId", async (req, res) => {
  try {
    const { resultId } = req.params;
    const result = await QuizResult.findById(resultId).lean();
    if (!result) return res.status(404).json({ error: "Result not found" });

    const totalQuestions = Array.isArray(result.answers) ? result.answers.length : 0;
    const percent = totalQuestions ? Number(((result.correctCount / totalQuestions) * 100).toFixed(2)) : 0;

    // Also fetch session questions for detailed view
    let questions = [];
    try {
      const session = await QuizSession.findById(result.quizSessionId).lean();
      questions = Array.isArray(session?.questions) ? session.questions.map((q) => ({ question: q.question, options: q.options, correctOption: q.correctOption })) : [];
    } catch {}

    const detailedAnswers = (result.answers || []).map((a) => ({
      index: a.index,
      selectedOption: a.selectedOption,
      correctOption: a.correctOption,
      isCorrect: a.isCorrect,
      question: questions[a.index]?.question || '',
      options: questions[a.index]?.options || [],
    }));

    return res.json({
      result: {
        _id: result._id,
        classId: result.classId,
        quizSessionId: result.quizSessionId,
        studentId: result.studentId,
        studentName: result.studentName,
        totalMarks: result.totalMarks,
        correctCount: result.correctCount,
        totalQuestions,
        percent,
        answers: result.answers,
        detailedAnswers,
        submittedAt: result.submittedAt,
      }
    });
  } catch (error) {
    console.error("Error fetching result:", error);
    return res.status(500).json({ error: "Failed to fetch result" });
  }
});

export default router;
