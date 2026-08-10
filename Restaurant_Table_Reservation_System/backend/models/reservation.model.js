const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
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
    guestCount: {
      type: Number,
      required: [true, 'Number of guests is required'],
      min: [1, 'Guest count must be at least 1 person'],
      max: [20, 'Maximum party size is 20 guests for online reservations']
    },
    tableArea: {
      type: String,
      required: [true, 'Seating table area is required'],
      enum: {
        values: [
          'Main Dining Room',
          'Rooftop Lounge',
          'Garden Patio',
          'Private Dining Suite',
          "Chef's Table",
          'Bar & High-Tops'
        ],
        message: '{VALUE} is not a recognized dining area'
      },
      default: 'Main Dining Room'
    },
    tableNumber: {
      type: String,
      trim: true,
      default: ''
    },
    reservationDate: {
      type: String,
      required: [true, 'Reservation date is required (YYYY-MM-DD)']
    },
    reservationTime: {
      type: String,
      required: [true, 'Reservation time slot is required (e.g. 07:30 PM)']
    },
    occasion: {
      type: String,
      enum: {
        values: [
          'Casual Dining',
          'Birthday',
          'Anniversary',
          'Business Dinner',
          'Date Night',
          'Family Gathering'
        ],
        message: '{VALUE} is not a valid occasion'
      },
      default: 'Casual Dining'
    },
    specialRequests: {
      type: String,
      trim: true,
      default: ''
    },
    isVIP: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: {
        values: ['Confirmed', 'Seated', 'Completed', 'Cancelled'],
        message: '{VALUE} is not a valid reservation status'
      },
      default: 'Confirmed'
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

// Auto-generate customId (e.g. RES-1042)
reservationSchema.pre('save', function (next) {
  if (!this.customId) {
    this.customId = `RES-${Math.floor(1000 + Math.random() * 9000)}`;
  }
  next();
});

const Reservation = mongoose.model('Reservation', reservationSchema);

module.exports = Reservation;
