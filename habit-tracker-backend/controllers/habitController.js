const Habit = require("../models/Habit");

/**
 * @desc Create a new habit
 * @route POST /api/habits
 * @access Private
 */
exports.createHabit = async (req, res) => {
  try {
    const { title } = req.body;

    const habit = await Habit.create({
      userId: req.userId,
      title
    });

    res.status(201).json(habit);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc Get all habits for logged-in user
 * @route GET /api/habits
 * @access Private
 */
exports.getHabits = async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.userId });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (const habit of habits) {
      if (habit.completedDates.length === 0) continue;

      const lastCompleted =
        habit.completedDates[habit.completedDates.length - 1];

      const lastDate = new Date(lastCompleted);
      lastDate.setHours(0, 0, 0, 0);

      const diffDays =
        (today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24);

      // 🔥 Missed more than 1 day → reset streak
      if (diffDays > 1) {
        habit.streak = 0;
        await habit.save();
      }
    }

    res.json(habits);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


/**
 * @desc Mark habit as completed for today
 * @route PUT /api/habits/:id/complete
 * @access Private
 */
exports.completeHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!habit) {
      return res.status(404).json({ message: "Habit not found" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const alreadyCompleted = habit.completedDates.some((date) => {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      return d.getTime() === today.getTime();
    });

    if (alreadyCompleted) {
      return res.status(409).json({
        message: "Habit already completed today"
      });
    }

    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const completedYesterday = habit.completedDates.some((date) => {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      return d.getTime() === yesterday.getTime();
    });

    // 🔥 Streak logic
    if (completedYesterday) {
      habit.streak += 1;
    } else {
      habit.streak = 1;
    }

    // 🔥 Update BEST streak
    habit.bestStreak = Math.max(habit.bestStreak, habit.streak);

    habit.completedDates.push(today);
    await habit.save();

    res.json({
      message: "Habit marked as completed",
      streak: habit.streak,
      bestStreak: habit.bestStreak
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


/**
 * @desc Delete habit
 * @route DELETE /api/habits/:id
 * @access Private
 */
exports.deleteHabit = async (req, res) => {
  try {
    const habit = await Habit.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!habit) {
      return res.status(404).json({ message: "Habit not found" });
    }

    res.json({ message: "Habit deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
exports.getHabitStats = async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.userId });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const habitStats = habits.map((habit) => {
      const daysSinceCreation =
        (today.getTime() - habit.createdAt.getTime()) /
        (1000 * 60 * 60 * 24) + 1;

      const successRate =
        daysSinceCreation > 0
          ? Math.round(
              (habit.completedDates.length / daysSinceCreation) * 100
            )
          : 0;

      return {
        habitId: habit._id,
        title: habit.title,
        currentStreak: habit.streak,
        bestStreak: habit.bestStreak,
        successRate
      };
    });

    res.json(habitStats);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
