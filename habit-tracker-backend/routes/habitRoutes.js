const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
  createHabit,
  getHabits,
  completeHabit,
  deleteHabit
} = require("../controllers/habitController");

// 🔒 All routes are protected
router.post("/", authMiddleware, createHabit);
router.get("/", authMiddleware, getHabits);
router.put("/:id/complete", authMiddleware, completeHabit);
router.delete("/:id", authMiddleware, deleteHabit);

module.exports = router;
