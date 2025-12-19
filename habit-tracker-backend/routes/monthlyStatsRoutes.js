const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getMonthlyStats } = require("../controllers/monthlyStatsController");

router.get("/", authMiddleware, getMonthlyStats);

module.exports = router;
