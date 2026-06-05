const express = require("express");
const router = express.Router();
const { createExpense, getBalances } = require("../controllers/expenseController");

// Import the protect middleware
const { protect } = require("../middleware/authMiddleware");

// protect is added BEFORE the controller
// It runs first, checks token, then allows access
router.post("/", protect, createExpense);
router.get("/balances", protect, getBalances);

module.exports = router;