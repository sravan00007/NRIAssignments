const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    customId: {
      type: String,
      unique: true,
      index: true
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      minlength: [3, 'Customer name must be at least 3 characters long']
    },
    customerPhone: {
      type: String,
      required: [true, 'Contact phone number is required'],
      trim: true
    },
    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: ''
    },
    movieTitle: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true
    },
    movieGenre: {
      type: String,
      required: [true, 'Movie genre is required'],
      trim: true,
      default: 'Action / Adventure'
    },
    theaterScreen: {
      type: String,
      required: [true, 'Theater screen selection is required'],
      trim: true,
      default: 'Screen 1 (IMAX Laser)'
    },
    experienceType: {
      type: String,
      enum: {
        values: ['IMAX 3D', 'Dolby Cinema', 'Standard 2D', 'VIP Lounge', '4DX'],
        message: '{VALUE} is not a valid cinema experience type'
      },
      default: 'Standard 2D'
    },
    showDate: {
      type: String,
      required: [true, 'Show date is required (YYYY-MM-DD)']
    },
    showTime: {
      type: String,
      required: [true, 'Show time slot is required (e.g. 07:30 PM)']
    },
    seatNumbers: {
      type: [String],
      required: [true, 'At least one seat must be selected'],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'Seat numbers list cannot be empty'
      }
    },
    ticketCount: {
      type: Number,
      required: [true, 'Ticket count is required'],
      min: [1, 'Must book at least 1 ticket'],
      max: [10, 'Maximum 10 tickets per booking']
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Ticket price per seat is required'],
      min: [5, 'Ticket price must be at least $5']
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required']
    },
    paymentStatus: {
      type: String,
      enum: {
        values: ['Paid', 'Pending', 'Refunded'],
        message: '{VALUE} is not a valid payment status'
      },
      default: 'Paid'
    },
    status: {
      type: String,
      enum: {
        values: ['Confirmed', 'Checked-In', 'Completed', 'Cancelled'],
        message: '{VALUE} is not a valid booking status'
      },
      default: 'Confirmed'
    },
    isVIP: {
      type: Boolean,
      default: false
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

// Pre-save hook: generate customId and ensure totalAmount calculation
bookingSchema.pre('save', function (next) {
  if (!this.customId) {
    this.customId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
  }
  if (!this.totalAmount || this.isModified('ticketCount') || this.isModified('ticketPrice')) {
    this.totalAmount = parseFloat((this.ticketCount * this.ticketPrice).toFixed(2));
  }
  next();
});

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
