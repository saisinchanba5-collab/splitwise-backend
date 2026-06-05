// =============================================
// routes/authRoutes.js
// URL rules for authentication
// =============================================

const express = require("express");
const router = express.Router();
const { signup, login } = require("../controllers/authController");

// POST /api/auth/signup → create account
router.post("/signup", signup);

// POST /api/auth/login → login and get token
router.post("/login", login);

module.exports = router;