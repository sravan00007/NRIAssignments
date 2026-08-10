const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema(
  {
    customId: {
      type: String,
      unique: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Habit title is required.'],
      trim: true,
      minlength: [3, 'Habit title must be at least 3 characters.']
    },
    description: {
      type: String,
      trim: true,
      default: 'Daily consistency and deliberate practice.'
    },
    category: {
      type: String,
      required: [true, 'Habit category is required.'],
      enum: {
        values: [
          'Health & Fitness',
          'Productivity',
          'Mindfulness',
          'Learning',
          'Finance',
          'Lifestyle'
        ],
        message: '{VALUE} is not a valid habit category.'
      },
      default: 'Health & Fitness'
    },
    frequency: {
      type: String,
      required: true,
      enum: {
        values: ['Daily', 'Weekdays', 'Weekends', '3x / Week', 'Weekly'],
        message: '{VALUE} is not a valid frequency.'
      },
      default: 'Daily'
    },
    timeOfDay: {
      type: String,
      required: true,
      enum: {
        values: ['Morning', 'Afternoon', 'Evening', 'Anytime'],
        message: '{VALUE} is not a valid time of day.'
      },
      default: 'Morning'
    },
    priority: {
      type: String,
      required: true,
      enum: {
        values: ['High', 'Medium', 'Low'],
        message: '{VALUE} is not a valid priority.'
      },
      default: 'Medium'
    },
    targetDaysPerWeek: {
      type: Number,
      default: 7,
      min: [1, 'Target days per week must be at least 1.'],
      max: [7, 'Target days per week cannot exceed 7.']
    },
    currentStreak: {
      type: Number,
      default: 0,
      min: 0
    },
    bestStreak: {
      type: Number,
      default: 0,
      min: 0
    },
    completedDates: {
      type: [String], // Array of 'YYYY-MM-DD' formatted strings
      default: []
    },
    color: {
      type: String,
      default: '#10b981'
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ['Active', 'Paused', 'Completed', 'Archived'],
        message: '{VALUE} is not a valid habit status.'
      },
      default: 'Active'
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret.customId || ret._id.toString();
        return ret;
      }
    },
    toObject: { virtuals: true }
  }
);

// Pre-save hook: auto-generate customId (e.g. HAB-1001, HAB-1002)
habitSchema.pre('save', async function (next) {
  if (!this.customId) {
    const allHabits = await this.constructor
      .find({ customId: /^HAB-\d+$/ })
      .select('customId')
      .lean();

    let maxNum = 1000;
    for (const h of allHabits) {
      if (h.customId) {
        const num = parseInt(h.customId.replace('HAB-', ''), 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    }
    this.customId = `HAB-${maxNum + 1}`;
  }
  next();
});

const Habit = mongoose.model('Habit', habitSchema);

module.exports = Habit;
