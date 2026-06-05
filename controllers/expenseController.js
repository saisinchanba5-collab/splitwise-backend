// =============================================
// controllers/expenseController.js
//
// This handles two things:
// 1. Creating a new expense (POST /api/expenses)
// 2. Getting balances - who owes whom (GET /api/balances)
// =============================================

const Expense = require("../models/Expense");
const User = require("../models/User");

// =============================================
// createExpense
// Called when: POST /api/expenses
//
// Real example:
// Arjun paid ₹1000 for dinner with Joy and Jewel
// Each person owes ₹333.33
// =============================================
const createExpense = async (req, res) => {
  try {
    // Get data from request body
    // Example body:
    // {
    //   "amount": 1000,
    //   "description": "Dinner",
    //   "paidBy": "6a05c1e5543874f42e0a11da",
    //   "participants": [
    //     "6a05c1e5543874f42e0a11da",
    //     "6a05c2f6543874f42e0a11db",
    //     "6a05c378543874f42e0a11de"
    //   ]
    // }
    const { amount, description, paidBy, participants } = req.body;

    // Step 1: Check all required fields exist
    if (!amount || !paidBy || !participants) {
      return res.status(400).json({
        message: "Please provide amount, paidBy, and participants"
      });
    }

    // Step 2: Check participants is an array with at least 1 person
    if (!Array.isArray(participants) || participants.length === 0) {
      return res.status(400).json({
        message: "Participants must be a non-empty array of user IDs"
      });
    }

    // Step 3: Save the expense to MongoDB
    const expense = await Expense.create({
      amount,
      description,
      paidBy,
      participants,
      splitType: "equal"
    });

    // Step 4: Send back the created expense
    return res.status(201).json({
      message: "Expense created successfully",
      expense
    });

  } catch (error) {
    console.error("Error in createExpense:", error.message);
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// =============================================
// getBalances
// Called when: GET /api/balances
//
// This is the CORE Splitwise logic.
// It figures out who owes whom how much.
//
// Example:
// Arjun paid ₹1000 for Arjun + Joy + Jewel
// Each share = ₹1000 / 3 = ₹333.33
//
// Joy owes Arjun ₹333.33
// Jewel owes Arjun ₹333.33
// Arjun owes nobody (he paid)
// =============================================
const getBalances = async (req, res) => {
  try {
    // Step 1: Get ALL expenses from MongoDB
    // .populate() replaces the ID with the actual user object
    // So instead of "6a05c1e5..." you get { name: "Arjun", email: "..." }
    const expenses = await Expense.find()
      .populate("paidBy", "name email")
      .populate("participants", "name email");

    // Step 2: Create a balances object
    // This will track how much each person owes or is owed
    // Example: { "Arjun": 666.66, "Joy": -333.33, "Jewel": -333.33 }
    // Positive = someone owes YOU money
    // Negative = you owe someone money
    const balances = {};

    // Step 3: Loop through every expense
    expenses.forEach((expense) => {
      const totalAmount = expense.amount;
      const numParticipants = expense.participants.length;

      // Calculate each person's equal share
      // ₹1000 / 3 people = ₹333.33 each
      const sharePerPerson = totalAmount / numParticipants;

      // Get the name of the person who paid
      const payerName = expense.paidBy.name;

      // Make sure payer exists in balances object
      // If not, start them at 0
      if (!balances[payerName]) {
        balances[payerName] = 0;
      }

      // Step 4: Loop through every participant in this expense
      expense.participants.forEach((participant) => {
        const participantName = participant.name;

        // Make sure participant exists in balances object
        if (!balances[participantName]) {
          balances[participantName] = 0;
        }

        // If participant is NOT the payer, they owe money
        if (participantName !== payerName) {
          // Participant owes sharePerPerson to the payer
          // So participant's balance goes DOWN (negative = owes money)
          balances[participantName] -= sharePerPerson;

          // Payer's balance goes UP (positive = is owed money)
          balances[payerName] += sharePerPerson;
        }
        // If participant IS the payer, we skip
        // The payer doesn't owe themselves money
      });
    });

    // Step 5: Round all balances to 2 decimal places
    // Fixes floating point issues like 333.3333333
    const roundedBalances = {};
    Object.keys(balances).forEach((name) => {
      roundedBalances[name] = parseFloat(balances[name].toFixed(2));
    });

    // Step 6: Send back the balances
    return res.status(200).json({
      message: "Balances calculated successfully",
      balances: roundedBalances
    });

  } catch (error) {
    console.error("Error in getBalances:", error.message);
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

// Export both functions
module.exports = { createExpense, getBalances };