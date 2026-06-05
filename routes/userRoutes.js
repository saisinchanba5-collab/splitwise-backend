const express = require("express");

const router = express.Router();

const { createUser, getUsers } = require("../controllers/UserController");

router.post("/", createUser);
router.get("/", getUsers);   // ← ADD THIS

module.exports = router;