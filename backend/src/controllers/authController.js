import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Check if MongoDB is connected using global status
const isConnected = () => {
  return global.isConnected === true;
};

// REGISTER
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const nameNorm = (name || '').toLowerCase().trim();
    const emailNorm = (email || '').toLowerCase().trim();

    if (!isConnected()) {
      // Demo mode: always succeed
      console.log(`🔄 Demo registration: ${nameNorm} (${emailNorm})`);
      return res.status(201).json({
        message: "User registered successfully (demo mode)",
        demo: true
      });
    }

    const existing = await User.findOne({ email: emailNorm });
    if (existing) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name: nameNorm, email: emailNorm, password: hashedPassword, role });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error registering user", error });
  }
};

// LOGIN
export const loginUser = async (req, res) => {
  try {
    const { email, username, password } = req.body;
    if (!password || (!email && !username)) {
      return res.status(400).json({ message: "Email or username and password are required" });
    }

    if (!isConnected()) {
      // Demo mode: always succeed with demo token
      const demoRole = 'student';
      const token = jwt.sign(
        { id: 'demo-user', role: demoRole },
        process.env.JWT_SECRET,
        { expiresIn: "3h" }
      );
      console.log(`🔄 Demo login: ${username || email}`);
      return res.json({
        message: "Login successful (demo mode)",
        token,
        user: {
          id: 'demo-user',
          name: username || email.split('@')[0],
          email: email || '',
          role: demoRole
        },
        demo: true
      });
    }

    const emailNorm = email ? String(email).toLowerCase().trim() : null;
    const usernameNorm = username ? String(username).toLowerCase().trim() : null;
    const query = emailNorm ? { email: emailNorm } : { name: usernameNorm };
    const user = await User.findOne(query);
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "3h" }
    );

    res.json({
      message: "Login successful",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error });
  }
};
