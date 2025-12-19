const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { exportHabitReport } = require("../controllers/exportController");

router.get("/", authMiddleware, exportHabitReport);

module.exports = router;
