const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

// Routes
const authRoutes = require("./routes/authRoutes");
const habitRoutes = require("./routes/habitRoutes");
const statsRoutes = require("./routes/statsRoutes");

dotenv.config();

const app = express();

/* ===================== MIDDLEWARES ===================== */
app.use(cors());
app.use(express.json()); // ⭐ REQUIRED for req.body

/* ===================== DATABASE ===================== */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });

/* ===================== ROUTES ===================== */
app.use("/api/auth", authRoutes);
app.use("/api/habits", habitRoutes);
app.use("/api/stats", statsRoutes);

/* ===================== HEALTH CHECK ===================== */
app.get("/", (req, res) => {
  res.send("Habit Tracker API is running");
});

/* ===================== SERVER ===================== */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
const monthlyStatsRoutes = require("./routes/monthlyStatsRoutes");

app.use("/api/stats/monthly", monthlyStatsRoutes);
const habitAnalysisRoutes = require("./routes/habitAnalysisRoutes");

app.use("/api/stats/habits", habitAnalysisRoutes);
const exportRoutes = require("./routes/exportRoutes");

app.use("/api/export", exportRoutes);
