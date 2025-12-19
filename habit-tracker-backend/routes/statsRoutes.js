const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getHabitStats } = require("../controllers/statsController");

router.get("/", authMiddleware, getHabitStats);

module.exports = router;
