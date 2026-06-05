// =============================================
// controllers/authController.js
// Handles signup and login logic
// =============================================

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// =============================================
// SIGNUP
// POST /api/auth/signup
// =============================================
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Step 1: Check all fields exist
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please provide name, email and password"
      });
    }

    // Step 2: Check if email already registered
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered. Please login."
      });
    }

    // Step 3: Hash the password
    // bcrypt.hash(password, 10)
    // 10 = "salt rounds" = how scrambled the password gets
    // Higher number = more secure but slower
    // 10 is the industry standard
    const hashedPassword = await bcrypt.hash(password, 10);

    // Step 4: Save user with hashed password
    // We NEVER save the original password
    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    // Step 5: Create JWT token
    // jwt.sign(payload, secret, options)
    // payload = data stored inside token
    // secret = your JWT_SECRET from .env
    // expiresIn = token expires after 7 days
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Step 6: Send back token and user info
    return res.status(201).json({
      message: "Account created successfully",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Signup error:", error.message);
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// =============================================
// LOGIN
// POST /api/auth/login
// =============================================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Step 1: Check fields exist
    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password"
      });
    }

    // Step 2: Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // Step 3: Compare password with hashed password
    // bcrypt.compare() returns true or false
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // Step 4: Create JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Step 5: Send token back
    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

module.exports = { signup, login };