import express from "express";
import { registerUser, loginUser } from "../controllers/authController.js";

const router = express.Router();

// Add logging middleware
router.use((req, res, next) => {
  console.log(`🔗 ${req.method} ${req.path} - ${new Date().toISOString()}`);
  next();
});

router.post("/register", async (req, res) => {
  console.log("📝 Registration attempt:", req.body);
  await registerUser(req, res);
});

router.post("/login", async (req, res) => {
  console.log("🔑 Login attempt:", req.body);
  await loginUser(req, res);
});

export default router;
