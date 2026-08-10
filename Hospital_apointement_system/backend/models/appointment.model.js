const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    customId: {
      type: String,
      unique: true,
      index: true
    },
    patientName: {
      type: String,
      required: [true, 'Patient full name is required'],
      trim: true,
      minlength: [3, 'Patient name must be at least 3 characters long']
    },
    patientAge: {
      type: Number,
      required: [true, 'Patient age is required'],
      min: [1, 'Age must be at least 1'],
      max: [120, 'Age cannot exceed 120']
    },
    patientGender: {
      type: String,
      required: [true, 'Patient gender is required'],
      enum: {
        values: ['Male', 'Female', 'Other'],
        message: '{VALUE} is not a valid gender'
      },
      default: 'Male'
    },
    patientPhone: {
      type: String,
      required: [true, 'Patient contact phone is required'],
      trim: true
    },
    patientEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },
    departmentId: {
      type: String,
      required: [true, 'Department ID is required'],
      trim: true
    },
    departmentName: {
      type: String,
      required: [true, 'Department name is required'],
      trim: true
    },
    doctorId: {
      type: String,
      required: [true, 'Doctor ID is required'],
      trim: true
    },
    doctorName: {
      type: String,
      required: [true, 'Doctor name is required'],
      trim: true
    },
    appointmentDate: {
      type: String,
      required: [true, 'Appointment date is required (YYYY-MM-DD)']
    },
    appointmentTime: {
      type: String,
      required: [true, 'Appointment time slot is required (e.g. 10:00 AM)']
    },
    reason: {
      type: String,
      trim: true,
      default: ''
    },
    isEmergency: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: {
        values: ['Scheduled', 'In-Progress', 'Completed', 'Cancelled'],
        message: '{VALUE} is not a valid status'
      },
      default: 'Scheduled'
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

// Pre-save hook to auto-generate a human-readable customId (e.g., APT-1042) if not set
appointmentSchema.pre('save', function (next) {
  if (!this.customId) {
    this.customId = `APT-${Math.floor(1000 + Math.random() * 9000)}`;
  }
  next();
});

const Appointment = mongoose.model('Appointment', appointmentSchema);

module.exports = Appointment;
