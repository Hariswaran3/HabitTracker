const Habit = require("../models/Habit");

exports.getHabitStats = async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.userId });

    const totalHabits = habits.length;

    // 📅 Normalize today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let completedToday = 0;
    let totalCompleted = 0;
    let longestStreak = 0;
    let currentStreakTotal = 0;

    // 🧮 Used for accurate completion %
    let possibleCompletions = 0;

    // 📊 Last 7 days map
    const last7Days = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      last7Days[d.toISOString().slice(0, 10)] = 0;
    }

    habits.forEach((habit) => {
      // 🔥 Streak calculations
      longestStreak = Math.max(longestStreak, habit.streak);
      currentStreakTotal += habit.streak;

      // 📅 Days since habit created
      const createdAt = new Date(habit.createdAt);
      createdAt.setHours(0, 0, 0, 0);

      const daysSinceCreated =
        Math.floor(
          (today.getTime() - createdAt.getTime()) /
            (1000 * 60 * 60 * 24)
        ) + 1;

      possibleCompletions += daysSinceCreated;

      habit.completedDates.forEach((date) => {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);

        totalCompleted++;

        // ✅ Completed today
        if (d.getTime() === today.getTime()) {
          completedToday++;
        }

        // 📊 Last 7 days tracking
        const key = d.toISOString().slice(0, 10);
        if (last7Days[key] !== undefined) {
          last7Days[key]++;
        }
      });
    });

    // 🎯 Accurate completion percentage
    const completionPercentage =
      possibleCompletions === 0
        ? 0
        : Math.round((totalCompleted / possibleCompletions) * 100);

    res.json({
      totalHabits,
      completedToday,
      totalCompleted,
      longestStreak,
      currentStreakTotal,
      completionPercentage,
      last7Days
    });
  } catch (error) {
    console.error("STATS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};
