const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Dish item name is required.'],
      trim: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1.'],
      default: 1
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Item price cannot be negative.']
    }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customId: {
      type: String,
      unique: true,
      index: true
    },
    customerName: {
      type: String,
      required: [true, 'Customer full name is required.'],
      trim: true,
      minlength: [3, 'Customer name must be at least 3 characters.']
    },
    customerPhone: {
      type: String,
      required: [true, 'Customer contact phone is required.'],
      trim: true
    },
    deliveryAddress: {
      type: String,
      required: [true, 'Delivery street address is required.'],
      trim: true
    },
    restaurantName: {
      type: String,
      required: [true, 'Restaurant name is required.'],
      trim: true
    },
    cuisine: {
      type: String,
      required: true,
      enum: {
        values: [
          'Italian',
          'Japanese',
          'Mexican',
          'American',
          'Asian Fusion',
          'Healthy & Bowls'
        ],
        message: '{VALUE} is not a valid cuisine category.'
      },
      default: 'Italian'
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: function (val) {
          return Array.isArray(val) && val.length > 0;
        },
        message: 'Order must contain at least 1 food item.'
      }
    },
    subtotal: {
      type: Number,
      default: 0
    },
    deliveryFee: {
      type: Number,
      default: 4.99
    },
    tax: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      default: 0
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: ['Credit Card', 'Apple Pay', 'Cash on Delivery', 'UPI'],
      default: 'Credit Card'
    },
    paymentStatus: {
      type: String,
      required: true,
      enum: ['Paid', 'Pending', 'Refunded'],
      default: 'Paid'
    },
    deliveryNotes: {
      type: String,
      trim: true,
      default: ''
    },
    estimatedDeliveryTime: {
      type: String,
      default: '25-35 mins'
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ['Placed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'],
        message: '{VALUE} is not a valid order delivery status.'
      },
      default: 'Placed'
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

// Pre-save hook: auto-calculate subtotal, tax, totalAmount, and customId (e.g. ORD-1001)
orderSchema.pre('save', async function (next) {
  // 1. Calculate financial amounts
  if (this.items && this.items.length > 0) {
    const computedSubtotal = this.items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );
    this.subtotal = parseFloat(computedSubtotal.toFixed(2));
    this.tax = parseFloat((this.subtotal * 0.0825).toFixed(2)); // 8.25% standard tax
    this.totalAmount = parseFloat(
      (this.subtotal + (this.deliveryFee || 0) + this.tax).toFixed(2)
    );
  }

  // 2. Generate unique sequential customId
  if (!this.customId) {
    const allOrders = await this.constructor
      .find({ customId: /^ORD-\d+$/ })
      .select('customId')
      .lean();

    let maxNum = 1000;
    for (const o of allOrders) {
      if (o.customId) {
        const num = parseInt(o.customId.replace('ORD-', ''), 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    }
    this.customId = `ORD-${maxNum + 1}`;
  }
  next();
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
