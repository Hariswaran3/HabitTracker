const mongoose = require("mongoose");

const habitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    completedDates: {
      type: [Date],
      default: []
    },
    streak: {
      type: Number,
      default: 0
    },
    bestStreak: {              // 🔥 NEW
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Habit", habitSchema);
