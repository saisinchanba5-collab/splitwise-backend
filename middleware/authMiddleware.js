// =============================================
// middleware/authMiddleware.js
//
// This file PROTECTS routes.
// It runs BEFORE your controller on protected routes.
//
// Think of it as a security guard at a door:
// → No token = "Sorry, you can't enter"
// → Fake token = "This token is invalid"
// → Valid token = "Welcome, here's your userId"
// =============================================

const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  // next = "move on to the actual route handler"

  try {
    // Step 1: Get the token from request headers
    // Frontend sends token like this:
    // Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
    const authHeader = req.headers.authorization;

    // Step 2: Check if token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "No token provided. Please login first."
      });
    }

    // Step 3: Extract just the token part
    // "Bearer eyJhbGci..." → "eyJhbGci..."
    const token = authHeader.split(" ")[1];

    // Step 4: Verify the token using JWT_SECRET
    // If token is fake or expired, this will throw an error
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // decoded = { userId: "6a05c1e5...", iat: ..., exp: ... }

    // Step 5: Attach userId to request
    // Now any controller can access req.userId
    req.userId = decoded.userId;

    // Step 6: Move on to the actual controller
    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token. Please login again."
    });
  }
};

module.exports = { protect };