const Habit = require('../models/habit.model');

// Helper to generate past dates (YYYY-MM-DD)
const getPastDateStr = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const todayStr = () => new Date().toISOString().split('T')[0];

// Seed demo habits with realistic streak histories
const SEED_HABITS = [
  {
    customId: 'HAB-1001',
    title: 'Daily 5km Morning Run',
    description: 'Boost cardiovascular fitness and morning dopamine with a steady 5km run before work.',
    category: 'Health & Fitness',
    frequency: 'Daily',
    timeOfDay: 'Morning',
    priority: 'High',
    targetDaysPerWeek: 7,
    currentStreak: 6,
    bestStreak: 14,
    completedDates: [
      getPastDateStr(0),
      getPastDateStr(1),
      getPastDateStr(2),
      getPastDateStr(3),
      getPastDateStr(4),
      getPastDateStr(5),
      getPastDateStr(8),
      getPastDateStr(9),
      getPastDateStr(10)
    ],
    color: '#10b981',
    status: 'Active'
  },
  {
    customId: 'HAB-1002',
    title: 'Read 30 Pages of Non-Fiction',
    description: 'Continuous knowledge acquisition across software architecture, psychology, and biographies.',
    category: 'Learning',
    frequency: 'Daily',
    timeOfDay: 'Evening',
    priority: 'High',
    targetDaysPerWeek: 7,
    currentStreak: 12,
    bestStreak: 21,
    completedDates: [
      getPastDateStr(0),
      getPastDateStr(1),
      getPastDateStr(2),
      getPastDateStr(3),
      getPastDateStr(4),
      getPastDateStr(5),
      getPastDateStr(6),
      getPastDateStr(7),
      getPastDateStr(8),
      getPastDateStr(9),
      getPastDateStr(10),
      getPastDateStr(11)
    ],
    color: '#6366f1',
    status: 'Active'
  },
  {
    customId: 'HAB-1003',
    title: '2-Hour Deep Work & Focused Coding',
    description: 'Distraction-free high-leverage software engineering and algorithm problem solving.',
    category: 'Productivity',
    frequency: 'Weekdays',
    timeOfDay: 'Morning',
    priority: 'High',
    targetDaysPerWeek: 5,
    currentStreak: 4,
    bestStreak: 18,
    completedDates: [
      getPastDateStr(0),
      getPastDateStr(1),
      getPastDateStr(2),
      getPastDateStr(3),
      getPastDateStr(7),
      getPastDateStr(8)
    ],
    color: '#f59e0b',
    status: 'Active'
  },
  {
    customId: 'HAB-1004',
    title: 'Mindfulness Meditation & Breathwork',
    description: '15 minutes of Box Breathing and Vipassana meditation to clear mental fog.',
    category: 'Mindfulness',
    frequency: 'Daily',
    timeOfDay: 'Morning',
    priority: 'Medium',
    targetDaysPerWeek: 7,
    currentStreak: 3,
    bestStreak: 9,
    completedDates: [
      getPastDateStr(0),
      getPastDateStr(1),
      getPastDateStr(2),
      getPastDateStr(5),
      getPastDateStr(6)
    ],
    color: '#8b5cf6',
    status: 'Active'
  },
  {
    customId: 'HAB-1005',
    title: 'Track Daily Expenses & Investments',
    description: 'Review personal runway, budget allocation, and portfolio rebalancing.',
    category: 'Finance',
    frequency: 'Daily',
    timeOfDay: 'Evening',
    priority: 'Medium',
    targetDaysPerWeek: 7,
    currentStreak: 2,
    bestStreak: 30,
    completedDates: [
      getPastDateStr(0),
      getPastDateStr(1),
      getPastDateStr(4)
    ],
    color: '#06b6d4',
    status: 'Active'
  }
];

/**
 * Helper: Find by customId or MongoDB ObjectId
 */
const findHabitByIdOrCustomId = async (id) => {
  if (id.startsWith('HAB-')) {
    return await Habit.findOne({ customId: id });
  }
  return (await Habit.findOne({ customId: id })) || (await Habit.findById(id));
};

/**
 * Helper: Calculate current consecutive day streak from completedDates array
 */
const calculateStreaks = (datesArray = []) => {
  if (!datesArray || datesArray.length === 0) return { currentStreak: 0, bestStreak: 0 };

  const sortedDates = [...new Set(datesArray)].sort();
  const today = todayStr();
  const yesterday = getPastDateStr(1);

  // Check if today or yesterday is completed to maintain streak
  let currentStreak = 0;
  let checkDate = new Date();
  
  // If not completed today, start checking from yesterday
  if (!sortedDates.includes(today)) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  while (true) {
    const dStr = checkDate.toISOString().split('T')[0];
    if (sortedDates.includes(dStr)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  // Calculate best consecutive streak in history
  let bestStreak = 0;
  let tempStreak = 0;
  let prevDate = null;

  for (const dateStr of sortedDates) {
    const currDate = new Date(dateStr + 'T00:00:00');
    if (!prevDate) {
      tempStreak = 1;
    } else {
      const diffTime = currDate.getTime() - prevDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 3600 * 24));
      if (diffDays === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    }
    if (tempStreak > bestStreak) {
      bestStreak = tempStreak;
    }
    prevDate = currDate;
  }

  return {
    currentStreak,
    bestStreak: Math.max(bestStreak, currentStreak)
  };
};

/**
 * 1. GET /api/habits - Retrieve all habits with search & multi-criteria filtering
 */
exports.getAllHabits = async (req, res, next) => {
  try {
    const { search, category, frequency, priority, status, timeOfDay } = req.query;
    const filter = {};

    if (category && category !== 'ALL') filter.category = category;
    if (frequency && frequency !== 'ALL') filter.frequency = frequency;
    if (priority && priority !== 'ALL') filter.priority = priority;
    if (status && status !== 'ALL') filter.status = status;
    if (timeOfDay && timeOfDay !== 'ALL') filter.timeOfDay = timeOfDay;

    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
        { customId: searchRegex }
      ];
    }

    const habits = await Habit.find(filter).sort({ priority: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: habits.length,
      data: habits
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. GET /api/habits/stats - Live Habit & Streak KPIs
 */
exports.getHabitStats = async (req, res, next) => {
  try {
    const total = await Habit.countDocuments();
    const active = await Habit.countDocuments({ status: 'Active' });
    const paused = await Habit.countDocuments({ status: 'Paused' });
    const archived = await Habit.countDocuments({ status: 'Archived' });

    const today = todayStr();
    const completedToday = await Habit.countDocuments({
      status: 'Active',
      completedDates: today
    });

    const allActiveHabits = await Habit.find({ status: 'Active' }).select('currentStreak bestStreak').lean();
    const totalCurrentStreak = allActiveHabits.reduce((sum, h) => sum + (h.currentStreak || 0), 0);
    const avgStreak = allActiveHabits.length > 0 ? (totalCurrentStreak / allActiveHabits.length).toFixed(1) : 0;
    const longestStreak = allActiveHabits.reduce((max, h) => Math.max(max, h.bestStreak || 0), 0);

    const completionRateToday = active > 0 ? Math.round((completedToday / active) * 100) : 0;

    const categoryBreakdown = await Habit.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        active,
        paused,
        archived,
        completedToday,
        completionRateToday,
        avgStreak: Number(avgStreak),
        longestStreak,
        categoryBreakdown
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 3. GET /api/habits/:id - Get single habit details
 */
exports.getHabitById = async (req, res, next) => {
  try {
    const habit = await findHabitByIdOrCustomId(req.params.id);

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: `Habit '${req.params.id}' was not found in MongoDB.`
      });
    }

    res.status(200).json({
      success: true,
      data: habit
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 4. POST /api/habits - Create a new habit
 */
exports.createHabit = async (req, res, next) => {
  try {
    const habitData = { ...req.body };
    const newHabit = await Habit.create(habitData);

    res.status(201).json({
      success: true,
      message: 'Habit created successfully in MongoDB!',
      data: newHabit
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 5. PUT /api/habits/:id - Update an existing habit
 */
exports.updateHabit = async (req, res, next) => {
  try {
    let habit = await findHabitByIdOrCustomId(req.params.id);

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: `Habit '${req.params.id}' not found.`
      });
    }

    const updatedHabit = await Habit.findByIdAndUpdate(habit._id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: `Habit '${updatedHabit.customId}' (${updatedHabit.title}) updated successfully!`,
      data: updatedHabit
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 6. POST /api/habits/:id/toggle - Toggle completion on a specific date
 */
exports.toggleHabitDate = async (req, res, next) => {
  try {
    const dateToToggle = req.body.date || todayStr();
    let habit = await findHabitByIdOrCustomId(req.params.id);

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: `Habit '${req.params.id}' not found.`
      });
    }

    let completedDates = [...(habit.completedDates || [])];
    const isAlreadyCompleted = completedDates.includes(dateToToggle);

    if (isAlreadyCompleted) {
      completedDates = completedDates.filter((d) => d !== dateToToggle);
    } else {
      completedDates.push(dateToToggle);
    }

    const { currentStreak, bestStreak } = calculateStreaks(completedDates);

    habit.completedDates = completedDates;
    habit.currentStreak = currentStreak;
    habit.bestStreak = Math.max(habit.bestStreak || 0, bestStreak);
    await habit.save();

    res.status(200).json({
      success: true,
      message: isAlreadyCompleted
        ? `Marked uncompleted for ${dateToToggle}`
        : `Completed for ${dateToToggle}! Streak: ${currentStreak} days 🔥`,
      data: habit
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 7. PATCH /api/habits/:id/status - Quick patch status
 */
exports.updateHabitStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Active', 'Paused', 'Completed', 'Archived'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    let habit = await findHabitByIdOrCustomId(req.params.id);

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: `Habit '${req.params.id}' not found.`
      });
    }

    habit.status = status;
    await habit.save();

    res.status(200).json({
      success: true,
      message: `Habit status updated to '${status}' successfully!`,
      data: habit
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 8. DELETE /api/habits/:id - Delete a habit
 */
exports.deleteHabit = async (req, res, next) => {
  try {
    let habit = await findHabitByIdOrCustomId(req.params.id);

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: `Habit '${req.params.id}' not found.`
      });
    }

    await Habit.findByIdAndDelete(habit._id);

    res.status(200).json({
      success: true,
      message: `Habit '${habit.customId}' (${habit.title}) was deleted from MongoDB.`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 9. POST /api/habits/seed - Seed demo habits
 */
exports.seedData = async (req, res, next) => {
  try {
    await Habit.deleteMany({});
    const seeded = await Habit.insertMany(SEED_HABITS);

    res.status(201).json({
      success: true,
      message: 'Database successfully seeded with demo habits!',
      count: seeded.length,
      data: seeded
    });
  } catch (error) {
    next(error);
  }
};
