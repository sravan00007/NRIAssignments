const mongoose = require('mongoose');
const Reservation = require('../models/reservation.model');

// Pre-seeded realistic restaurant reservations
const SEED_RESERVATIONS = [
  {
    customId: 'RES-1001',
    customerName: 'Eleanor Vance',
    customerPhone: '+1 (555) 432-8901',
    customerEmail: 'eleanor.vance@example.com',
    guestCount: 2,
    tableArea: 'Rooftop Lounge',
    tableNumber: 'Table R-04',
    reservationDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    reservationTime: '07:30 PM',
    occasion: 'Anniversary',
    specialRequests: 'Window view table and celebratory champagne flutes requested.',
    isVIP: true,
    status: 'Confirmed'
  },
  {
    customId: 'RES-1002',
    customerName: 'Marcus Sterling',
    customerPhone: '+1 (555) 890-4321',
    customerEmail: 'marcus.s@luxurygroup.com',
    guestCount: 6,
    tableArea: 'Private Dining Suite',
    tableNumber: 'Suite P-01',
    reservationDate: new Date().toISOString().split('T')[0],
    reservationTime: '08:00 PM',
    occasion: 'Business Dinner',
    specialRequests: 'Quiet area with AV presentation setup and sparkling water.',
    isVIP: true,
    status: 'Seated'
  },
  {
    customId: 'RES-1003',
    customerName: 'Chloe Bennett',
    customerPhone: '+1 (555) 345-6789',
    customerEmail: 'chloe.b@example.com',
    guestCount: 4,
    tableArea: 'Garden Patio',
    tableNumber: 'Patio G-08',
    reservationDate: new Date().toISOString().split('T')[0],
    reservationTime: '06:30 PM',
    occasion: 'Birthday',
    specialRequests: 'One guest has severe peanut allergy. Outdoor heater please.',
    isVIP: false,
    status: 'Confirmed'
  },
  {
    customId: 'RES-1004',
    customerName: 'Julian Rossi',
    customerPhone: '+1 (555) 678-9012',
    customerEmail: 'julian.rossi@example.com',
    guestCount: 2,
    tableArea: "Chef's Table",
    tableNumber: 'Chef Counter 02',
    reservationDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    reservationTime: '07:00 PM',
    occasion: 'Date Night',
    specialRequests: '7-course tasting menu with sommelier wine pairing.',
    isVIP: false,
    status: 'Completed'
  }
];

// Helper to query by MongoDB _id or human-readable customId (e.g. RES-1001)
const findQuery = (id) => {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return { $or: [{ _id: id }, { customId: id }] };
  }
  return { customId: id };
};

/**
 * @desc   Get all reservations with search and multi-filtering
 * @route  GET /api/reservations
 */
exports.getAllReservations = async (req, res, next) => {
  try {
    const { status, tableArea, date, isVIP, search } = req.query;
    const filter = {};

    if (status && status !== 'ALL') {
      filter.status = status;
    }
    if (tableArea && tableArea !== 'ALL') {
      filter.tableArea = tableArea;
    }
    if (date) {
      filter.reservationDate = date;
    }
    if (isVIP !== undefined && isVIP !== '') {
      filter.isVIP = isVIP === 'true';
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { customerName: regex },
        { customerPhone: regex },
        { customerEmail: regex },
        { customId: regex },
        { tableArea: regex },
        { specialRequests: regex }
      ];
    }

    const reservations = await Reservation.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reservations.length,
      data: reservations
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get live KPI reservation metrics
 * @route  GET /api/reservations/stats
 */
exports.getReservationStats = async (req, res, next) => {
  try {
    const total = await Reservation.countDocuments();
    const confirmed = await Reservation.countDocuments({ status: 'Confirmed' });
    const seated = await Reservation.countDocuments({ status: 'Seated' });
    const completed = await Reservation.countDocuments({ status: 'Completed' });
    const cancelled = await Reservation.countDocuments({ status: 'Cancelled' });
    const vips = await Reservation.countDocuments({ isVIP: true, status: { $ne: 'Cancelled' } });

    // Aggregate total guests
    const guestAgg = await Reservation.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalGuests: { $sum: '$guestCount' } } }
    ]);
    const totalGuests = guestAgg.length > 0 ? guestAgg[0].totalGuests : 0;

    res.status(200).json({
      success: true,
      data: {
        total,
        confirmed,
        seated,
        completed,
        cancelled,
        vips,
        totalGuests
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get single reservation details by ID
 * @route  GET /api/reservations/:id
 */
exports.getReservationById = async (req, res, next) => {
  try {
    const reservation = await Reservation.findOne(findQuery(req.params.id));

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: `Reservation with ID '${req.params.id}' was not found in the database.`
      });
    }

    res.status(200).json({
      success: true,
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Create a new table reservation
 * @route  POST /api/reservations
 */
exports.createReservation = async (req, res, next) => {
  try {
    const newReservation = await Reservation.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Table reservation successfully booked in MongoDB!',
      data: newReservation
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Update full reservation details
 * @route  PUT /api/reservations/:id
 */
exports.updateReservation = async (req, res, next) => {
  try {
    const updated = await Reservation.findOneAndUpdate(
      findQuery(req.params.id),
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Cannot update. Reservation with ID '${req.params.id}' was not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Reservation details updated successfully!',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Quick patch reservation status (Confirmed, Seated, Completed, Cancelled)
 * @route  PATCH /api/reservations/:id/status
 */
exports.updateReservationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status field is required in request body.'
      });
    }

    const updated = await Reservation.findOneAndUpdate(
      findQuery(req.params.id),
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Reservation with ID '${req.params.id}' was not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Reservation status updated to '${status}' successfully!`,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete / Cancel a reservation
 * @route  DELETE /api/reservations/:id
 */
exports.deleteReservation = async (req, res, next) => {
  try {
    const deleted = await Reservation.findOneAndDelete(findQuery(req.params.id));

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Cannot delete. Reservation with ID '${req.params.id}' was not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Reservation '${deleted.customId || deleted._id}' for ${deleted.customerName} has been cancelled and removed from MongoDB.`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Seed default reservations into MongoDB
 * @route  POST /api/reservations/seed
 */
exports.seedData = async (req, res, next) => {
  try {
    await Reservation.deleteMany({});
    const created = await Reservation.insertMany(SEED_RESERVATIONS);

    if (res) {
      return res.status(201).json({
        success: true,
        message: 'Database successfully seeded with demo restaurant reservations!',
        count: created.length,
        data: created
      });
    }
    console.log(`[Seed] Seeded ${created.length} restaurant reservations into MongoDB.`);
  } catch (error) {
    if (next) return next(error);
    console.error('[Seed Error]:', error);
  }
};
