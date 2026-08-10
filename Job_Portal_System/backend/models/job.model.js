const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    customId: {
      type: String,
      unique: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Job title is required.'],
      trim: true,
      minlength: [3, 'Job title must be at least 3 characters.']
    },
    company: {
      type: String,
      required: [true, 'Company name is required.'],
      trim: true
    },
    department: {
      type: String,
      required: [true, 'Department is required.'],
      enum: {
        values: [
          'Engineering',
          'Product & Design',
          'Data & AI',
          'Marketing',
          'Sales',
          'Operations',
          'Human Resources'
        ],
        message: '{VALUE} is not a supported department.'
      },
      default: 'Engineering'
    },
    location: {
      type: String,
      required: [true, 'Job location or HQ is required.'],
      trim: true,
      default: 'San Francisco, CA'
    },
    workplaceType: {
      type: String,
      required: true,
      enum: {
        values: ['Remote', 'Hybrid', 'On-Site'],
        message: '{VALUE} is not a valid workplace type.'
      },
      default: 'Remote'
    },
    jobType: {
      type: String,
      required: true,
      enum: {
        values: ['Full-Time', 'Part-Time', 'Contract', 'Internship'],
        message: '{VALUE} is not a valid job type.'
      },
      default: 'Full-Time'
    },
    experienceLevel: {
      type: String,
      required: true,
      enum: {
        values: ['Entry-Level', 'Mid-Level', 'Senior', 'Lead / Principal', 'Executive'],
        message: '{VALUE} is not a valid experience level.'
      },
      default: 'Senior'
    },
    salaryMin: {
      type: Number,
      default: 120000,
      min: [0, 'Minimum salary cannot be negative.']
    },
    salaryMax: {
      type: Number,
      default: 160000,
      min: [0, 'Maximum salary cannot be negative.']
    },
    salaryCurrency: {
      type: String,
      default: 'USD'
    },
    skillsRequired: {
      type: [String],
      default: ['React', 'Node.js', 'TypeScript'],
      validate: {
        validator: function (skills) {
          return Array.isArray(skills) && skills.length > 0;
        },
        message: 'At least one required skill must be specified.'
      }
    },
    description: {
      type: String,
      trim: true,
      default: 'We are seeking an exceptional professional to join our fast-growing team and deliver world-class products.'
    },
    contactEmail: {
      type: String,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please enter a valid recruiter email address.'
      ],
      default: 'careers@company.com'
    },
    applicantsCount: {
      type: Number,
      default: 0,
      min: 0
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ['Active', 'Interviewing', 'Filled', 'Archived'],
        message: '{VALUE} is not a valid job posting status.'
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

// Pre-save hook: auto-generate customId (e.g. JOB-1001, JOB-1006)
jobSchema.pre('save', async function (next) {
  if (!this.customId) {
    const allJobs = await this.constructor
      .find({ customId: /^JOB-\d+$/ })
      .select('customId')
      .lean();

    let maxNum = 1000;
    for (const j of allJobs) {
      if (j.customId) {
        const num = parseInt(j.customId.replace('JOB-', ''), 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    }
    this.customId = `JOB-${maxNum + 1}`;
  }
  next();
});

const Job = mongoose.model('Job', jobSchema);

module.exports = Job;
