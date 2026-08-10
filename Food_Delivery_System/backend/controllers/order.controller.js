const Order = require('../models/order.model');

// Seed demo food orders
const SEED_ORDERS = [
  {
    customId: 'ORD-1001',
    customerName: 'Marcus Vance',
    customerPhone: '+1 (555) 234-5678',
    deliveryAddress: '742 Evergreen Terrace, Apt 4B, San Francisco, CA',
    restaurantName: 'Truffle & Co. Italian Bistro',
    cuisine: 'Italian',
    items: [
      { name: 'Wood-Fired Truffle & Wild Mushroom Pizza', quantity: 1, price: 26.50 },
      { name: 'Housemade Pappardelle Bolognese', quantity: 1, price: 22.00 },
      { name: 'Classic Tiramisu al Mascarpone', quantity: 2, price: 9.00 }
    ],
    subtotal: 66.50,
    deliveryFee: 4.99,
    tax: 5.49,
    totalAmount: 76.98,
    paymentMethod: 'Credit Card',
    paymentStatus: 'Paid',
    deliveryNotes: 'Please ring bell 4B and leave on porch table.',
    estimatedDeliveryTime: '25-35 mins',
    status: 'Out for Delivery'
  },
  {
    customId: 'ORD-1002',
    customerName: 'Elena Rostova',
    customerPhone: '+1 (555) 876-5432',
    deliveryAddress: '1200 Market Street, Suite 1800, San Francisco, CA',
    restaurantName: 'Tokyo Sushi House',
    cuisine: 'Japanese',
    items: [
      { name: 'Omakase Nigiri Deluxe (10 pcs)', quantity: 2, price: 34.00 },
      { name: 'Dragon Roll with Eel & Avocado', quantity: 1, price: 18.50 },
      { name: 'Spicy Edamame with Sea Salt', quantity: 1, price: 7.50 }
    ],
    subtotal: 94.00,
    deliveryFee: 4.99,
    tax: 7.76,
    totalAmount: 106.75,
    paymentMethod: 'Apple Pay',
    paymentStatus: 'Paid',
    deliveryNotes: 'Reception desk drop-off during office hours.',
    estimatedDeliveryTime: '30-40 mins',
    status: 'Preparing'
  },
  {
    customId: 'ORD-1003',
    customerName: 'Devon Miller',
    customerPhone: '+1 (555) 345-9876',
    deliveryAddress: '350 Mission St, 12th Floor, San Francisco, CA',
    restaurantName: 'Le Burger Gourmet',
    cuisine: 'American',
    items: [
      { name: 'Smoked Angus Truffle Bacon Burger', quantity: 2, price: 19.50 },
      { name: 'Parmesan Truffle Fries', quantity: 2, price: 8.50 },
      { name: 'Salted Caramel Milkshake', quantity: 2, price: 7.00 }
    ],
    subtotal: 70.00,
    deliveryFee: 3.99,
    tax: 5.78,
    totalAmount: 79.77,
    paymentMethod: 'Credit Card',
    paymentStatus: 'Paid',
    deliveryNotes: 'Call upon arrival at main lobby entrance.',
    estimatedDeliveryTime: '20-30 mins',
    status: 'Placed'
  },
  {
    customId: 'ORD-1004',
    customerName: 'Sofia Ramirez',
    customerPhone: '+1 (555) 654-3210',
    deliveryAddress: '880 Valencia Street, San Francisco, CA',
    restaurantName: 'Taco Fiesta Cantina',
    cuisine: 'Mexican',
    items: [
      { name: 'Birria QuesaTacos Trio with Consomme', quantity: 2, price: 16.50 },
      { name: 'Carne Asada Loaded Nachos', quantity: 1, price: 15.00 },
      { name: 'Fresh Guacamole & Tortilla Chips', quantity: 1, price: 9.50 }
    ],
    subtotal: 57.50,
    deliveryFee: 4.99,
    tax: 4.74,
    totalAmount: 67.23,
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Pending',
    deliveryNotes: 'Side gate is unlocked. Hand delivery requested.',
    estimatedDeliveryTime: 'Completed',
    status: 'Delivered'
  },
  {
    customId: 'ORD-1005',
    customerName: 'Liam Chen',
    customerPhone: '+1 (555) 432-1098',
    deliveryAddress: '550 Montgomery St, San Francisco, CA',
    restaurantName: 'Verde Superfood Bowls',
    cuisine: 'Healthy & Bowls',
    items: [
      { name: 'Organic Dragonfruit Acai Power Bowl', quantity: 1, price: 14.50 },
      { name: 'Wild Salmon Quinoa Grain Bowl', quantity: 1, price: 18.00 },
      { name: 'Cold-Pressed Green Detox Juice', quantity: 1, price: 8.50 }
    ],
    subtotal: 41.00,
    deliveryFee: 3.99,
    tax: 3.38,
    totalAmount: 48.37,
    paymentMethod: 'Credit Card',
    paymentStatus: 'Paid',
    deliveryNotes: 'Leave at front desk with security guard.',
    estimatedDeliveryTime: 'Completed',
    status: 'Delivered'
  }
];

/**
 * Helper: Find by customId or MongoDB ObjectId
 */
const findOrderByIdOrCustomId = async (id) => {
  if (id.startsWith('ORD-')) {
    return await Order.findOne({ customId: id });
  }
  return (await Order.findOne({ customId: id })) || (await Order.findById(id));
};

/**
 * 1. GET /api/orders - Retrieve all food delivery orders with multi-criteria filtering
 */
exports.getAllOrders = async (req, res, next) => {
  try {
    const { search, restaurantName, cuisine, status, paymentStatus } = req.query;
    const filter = {};

    if (restaurantName && restaurantName !== 'ALL') filter.restaurantName = restaurantName;
    if (cuisine && cuisine !== 'ALL') filter.cuisine = cuisine;
    if (status && status !== 'ALL') filter.status = status;
    if (paymentStatus && paymentStatus !== 'ALL') filter.paymentStatus = paymentStatus;

    if (search && search.trim() !== '') {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { customerName: searchRegex },
        { customerPhone: searchRegex },
        { deliveryAddress: searchRegex },
        { restaurantName: searchRegex },
        { 'items.name': searchRegex },
        { customId: searchRegex }
      ];
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. GET /api/orders/stats - Live Revenue & Delivery KPIs
 */
exports.getOrderStats = async (req, res, next) => {
  try {
    const total = await Order.countDocuments();
    const placed = await Order.countDocuments({ status: 'Placed' });
    const preparing = await Order.countDocuments({ status: 'Preparing' });
    const outForDelivery = await Order.countDocuments({ status: 'Out for Delivery' });
    const delivered = await Order.countDocuments({ status: 'Delivered' });
    const cancelled = await Order.countDocuments({ status: 'Cancelled' });

    const activeDeliveries = placed + preparing + outForDelivery;

    // Aggregate total revenue
    const revenueAgg = await Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
    ]);
    const totalRevenue = revenueAgg.length > 0 ? parseFloat(revenueAgg[0].totalRevenue.toFixed(2)) : 0;
    const avgOrderValue = total > 0 ? parseFloat((totalRevenue / (total - cancelled || 1)).toFixed(2)) : 0;

    // Cuisine breakdown
    const cuisineBreakdown = await Order.aggregate([
      { $group: { _id: '$cuisine', count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        activeDeliveries,
        placed,
        preparing,
        outForDelivery,
        delivered,
        cancelled,
        totalRevenue,
        avgOrderValue,
        cuisineBreakdown
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 3. GET /api/orders/:id - Get single order details
 */
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await findOrderByIdOrCustomId(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Food delivery order '${req.params.id}' was not found in MongoDB.`
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 4. POST /api/orders - Place a new food delivery order
 */
exports.createOrder = async (req, res, next) => {
  try {
    const orderData = { ...req.body };

    // Calculate subtotal, tax, totalAmount
    if (orderData.items && orderData.items.length > 0) {
      const sub = orderData.items.reduce(
        (sum, itm) => sum + Number(itm.price) * Number(itm.quantity),
        0
      );
      orderData.subtotal = parseFloat(sub.toFixed(2));
      orderData.tax = parseFloat((orderData.subtotal * 0.0825).toFixed(2));
      orderData.deliveryFee = Number(orderData.deliveryFee) || 4.99;
      orderData.totalAmount = parseFloat(
        (orderData.subtotal + orderData.deliveryFee + orderData.tax).toFixed(2)
      );
    }

    const newOrder = await Order.create(orderData);

    res.status(201).json({
      success: true,
      message: 'Food delivery order placed successfully in MongoDB!',
      data: newOrder
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 5. PUT /api/orders/:id - Update an existing order
 */
exports.updateOrder = async (req, res, next) => {
  try {
    let order = await findOrderByIdOrCustomId(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order '${req.params.id}' not found.`
      });
    }

    const updateData = { ...req.body };

    if (updateData.items && updateData.items.length > 0) {
      const sub = updateData.items.reduce(
        (sum, itm) => sum + Number(itm.price) * Number(itm.quantity),
        0
      );
      updateData.subtotal = parseFloat(sub.toFixed(2));
      updateData.tax = parseFloat((updateData.subtotal * 0.0825).toFixed(2));
      updateData.deliveryFee = Number(updateData.deliveryFee) || order.deliveryFee || 4.99;
      updateData.totalAmount = parseFloat(
        (updateData.subtotal + updateData.deliveryFee + updateData.tax).toFixed(2)
      );
    }

    const updatedOrder = await Order.findByIdAndUpdate(order._id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: `Order '${updatedOrder.customId}' for ${updatedOrder.customerName} updated successfully!`,
      data: updatedOrder
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 6. PATCH /api/orders/:id/status - Quick patch order status
 */
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Placed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    let order = await findOrderByIdOrCustomId(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order '${req.params.id}' not found.`
      });
    }

    order.status = status;
    if (status === 'Delivered') {
      order.paymentStatus = 'Paid';
      order.estimatedDeliveryTime = 'Completed';
    }
    await order.save();

    res.status(200).json({
      success: true,
      message: `Order status updated to '${status}' successfully!`,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 7. DELETE /api/orders/:id - Cancel & delete order
 */
exports.deleteOrder = async (req, res, next) => {
  try {
    let order = await findOrderByIdOrCustomId(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order '${req.params.id}' not found.`
      });
    }

    await Order.findByIdAndDelete(order._id);

    res.status(200).json({
      success: true,
      message: `Order '${order.customId}' for ${order.customerName} was deleted from MongoDB.`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 8. POST /api/orders/seed - Seed demo food orders
 */
exports.seedData = async (req, res, next) => {
  try {
    await Order.deleteMany({});
    const seeded = await Order.insertMany(SEED_ORDERS);

    res.status(201).json({
      success: true,
      message: 'Database successfully seeded with demo food orders!',
      count: seeded.length,
      data: seeded
    });
  } catch (error) {
    next(error);
  }
};
