const Habit = require("../models/Habit");

exports.getMonthlyStats = async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.userId });

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    let totalMonthlyCompletions = 0;
    const habitCompletionMap = {};

    habits.forEach((habit) => {
      habitCompletionMap[habit.title] = 0;

      habit.completedDates.forEach((date) => {
        const d = new Date(date);
        if (d >= monthStart && d <= monthEnd) {
          totalMonthlyCompletions++;
          habitCompletionMap[habit.title]++;
        }
      });
    });

    // Best habit of the month
    let bestHabit = null;
    let max = 0;

    for (const habit in habitCompletionMap) {
      if (habitCompletionMap[habit] > max) {
        max = habitCompletionMap[habit];
        bestHabit = habit;
      }
    }

    const daysInMonth = monthEnd.getDate();
    const averageDailyCompletion = Math.round(
      totalMonthlyCompletions / daysInMonth
    );

    const possibleCompletions = habits.length * daysInMonth;
    const consistencyPercentage =
      possibleCompletions === 0
        ? 0
        : Math.round(
            (totalMonthlyCompletions / possibleCompletions) * 100
          );

    res.json({
      month: monthStart.toLocaleString("default", { month: "long" }),
      totalMonthlyCompletions,
      bestHabit,
      averageDailyCompletion,
      consistencyPercentage
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
