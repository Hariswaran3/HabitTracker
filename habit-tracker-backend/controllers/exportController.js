const Habit = require("../models/Habit");

exports.exportHabitReport = async (req, res) => {
  try {
    const format = req.query.format || "csv"; // csv | json
    const habits = await Habit.find({ userId: req.userId });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const reportData = habits.map((habit) => {
      const createdAt = new Date(habit.createdAt);
      createdAt.setHours(0, 0, 0, 0);

      const daysSinceCreated =
        Math.floor(
          (today.getTime() - createdAt.getTime()) /
            (1000 * 60 * 60 * 24)
        ) + 1;

      const totalCompletions = habit.completedDates.length;

      const successRate =
        daysSinceCreated === 0
          ? 0
          : Math.round((totalCompletions / daysSinceCreated) * 100);

      let difficulty = "Hard";
      if (successRate >= 80) difficulty = "Easy";
      else if (successRate >= 40) difficulty = "Medium";

      return {
        Habit: habit.title,
        DaysSinceCreated: daysSinceCreated,
        TotalCompletions: totalCompletions,
        CurrentStreak: habit.streak,
        BestStreak: habit.bestStreak,
        SuccessRate: `${successRate}%`,
        Difficulty: difficulty
      };
    });

    // ✅ JSON EXPORT
    if (format === "json") {
      res.setHeader(
        "Content-Disposition",
        "attachment; filename=habit-report.json"
      );
      return res.json(reportData);
    }

    // ✅ CSV EXPORT (DEFAULT)
    const headers = Object.keys(reportData[0] || {}).join(",");
    const rows = reportData.map((row) =>
      Object.values(row).join(",")
    );

    const csv = [headers, ...rows].join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=habit-report.csv"
    );

    res.send(csv);
  } catch (error) {
    console.error("EXPORT ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};
