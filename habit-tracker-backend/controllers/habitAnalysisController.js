const Habit = require("../models/Habit");

exports.getHabitAnalysis = async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.userId });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const analysis = habits.map((habit) => {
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
        habitId: habit._id,
        title: habit.title,
        daysSinceCreated,
        totalCompletions,
        currentStreak: habit.streak,
        bestStreak: habit.bestStreak,
        successRate,
        difficulty
      };
    });

    res.json(analysis);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
