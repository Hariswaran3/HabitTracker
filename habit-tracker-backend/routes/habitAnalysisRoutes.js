const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getHabitAnalysis } = require("../controllers/habitAnalysisController");

router.get("/", authMiddleware, getHabitAnalysis);

module.exports = router;
