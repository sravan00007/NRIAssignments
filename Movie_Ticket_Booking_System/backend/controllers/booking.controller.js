const mongoose = require('mongoose');
const Booking = require('../models/booking.model');

// Pre-seeded blockbuster cinema ticket bookings
const SEED_BOOKINGS = [
  {
    customId: 'TKT-1001',
    customerName: 'Christopher Nolan',
    customerPhone: '+1 (555) 789-0123',
    customerEmail: 'c.nolan@cinema.org',
    movieTitle: 'Oppenheimer',
    movieGenre: 'Drama / Biopic',
    theaterScreen: 'Screen 1 (IMAX 70mm)',
    experienceType: 'IMAX 3D',
    showDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    showTime: '07:30 PM',
    seatNumbers: ['F-12', 'F-13'],
    ticketCount: 2,
    ticketPrice: 20.00,
    totalAmount: 40.00,
    paymentStatus: 'Paid',
    status: 'Confirmed',
    isVIP: true
  },
  {
    customId: 'TKT-1002',
    customerName: 'Zendaya Coleman',
    customerPhone: '+1 (555) 890-4321',
    customerEmail: 'zendaya@hollywood.com',
    movieTitle: 'Dune: Part Two',
    movieGenre: 'Sci-Fi / Adventure',
    theaterScreen: 'Screen 2 (Dolby Atmos)',
    experienceType: 'Dolby Cinema',
    showDate: new Date().toISOString().split('T')[0],
    showTime: '08:15 PM',
    seatNumbers: ['E-07', 'E-08', 'E-09', 'E-10'],
    ticketCount: 4,
    ticketPrice: 18.50,
    totalAmount: 74.00,
    paymentStatus: 'Paid',
    status: 'Checked-In',
    isVIP: true
  },
  {
    customId: 'TKT-1003',
    customerName: 'Miles Morales',
    customerPhone: '+1 (555) 345-6789',
    customerEmail: 'miles.m@spiderverse.io',
    guestCount: 2,
    movieTitle: 'Spider-Man: Across the Spider-Verse',
    movieGenre: 'Animation / Action',
    theaterScreen: 'Screen 4 (4DX Experience)',
    experienceType: '4DX',
    showDate: new Date().toISOString().split('T')[0],
    showTime: '05:00 PM',
    seatNumbers: ['D-05', 'D-06'],
    ticketCount: 2,
    ticketPrice: 22.00,
    totalAmount: 44.00,
    paymentStatus: 'Paid',
    status: 'Confirmed',
    isVIP: false
  },
  {
    customId: 'TKT-1004',
    customerName: 'Arthur Fleck',
    customerPhone: '+1 (555) 678-9012',
    customerEmail: 'arthur.f@gotham.city',
    movieTitle: 'The Dark Knight',
    movieGenre: 'Action / Crime',
    theaterScreen: 'Screen 3 (VIP Lounge)',
    experienceType: 'VIP Lounge',
    showDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    showTime: '09:00 PM',
    seatNumbers: ['C-01'],
    ticketCount: 1,
    ticketPrice: 24.00,
    totalAmount: 24.00,
    paymentStatus: 'Paid',
    status: 'Completed',
    isVIP: true
  }
];

// Helper to query by MongoDB _id or customId
const findBookingQuery = (id) => {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return { $or: [{ _id: id }, { customId: id }] };
  }
  return { customId: id };
};

/**
 * @desc   Get all ticket bookings with search and multi-filtering
 * @route  GET /api/bookings
 */
exports.getAllBookings = async (req, res, next) => {
  try {
    const { status, movieTitle, theaterScreen, experienceType, date, search } = req.query;
    const filter = {};

    if (status && status !== 'ALL') {
      filter.status = status;
    }
    if (movieTitle && movieTitle !== 'ALL') {
      filter.movieTitle = movieTitle;
    }
    if (theaterScreen && theaterScreen !== 'ALL') {
      filter.theaterScreen = theaterScreen;
    }
    if (experienceType && experienceType !== 'ALL') {
      filter.experienceType = experienceType;
    }
    if (date) {
      filter.showDate = date;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { customerName: regex },
        { customerPhone: regex },
        { customerEmail: regex },
        { customId: regex },
        { movieTitle: regex },
        { seatNumbers: regex }
      ];
    }

    const bookings = await Booking.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get live KPI metrics (Tickets sold, revenue, statuses)
 * @route  GET /api/bookings/stats
 */
exports.getBookingStats = async (req, res, next) => {
  try {
    const total = await Booking.countDocuments();
    const confirmed = await Booking.countDocuments({ status: 'Confirmed' });
    const checkedIn = await Booking.countDocuments({ status: 'Checked-In' });
    const completed = await Booking.countDocuments({ status: 'Completed' });
    const cancelled = await Booking.countDocuments({ status: 'Cancelled' });

    // Aggregate tickets sold and total revenue from active bookings
    const agg = await Booking.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalTickets: { $sum: '$ticketCount' },
          totalRevenue: { $sum: '$totalAmount' }
        }
      }
    ]);

    const totalTickets = agg.length > 0 ? agg[0].totalTickets : 0;
    const totalRevenue = agg.length > 0 ? parseFloat(agg[0].totalRevenue.toFixed(2)) : 0;

    res.status(200).json({
      success: true,
      data: {
        total,
        confirmed,
        checkedIn,
        completed,
        cancelled,
        totalTickets,
        totalRevenue
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get single ticket booking by ID
 * @route  GET /api/bookings/:id
 */
exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findOne(findBookingQuery(req.params.id));

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: `Movie ticket booking with ID '${req.params.id}' was not found.`
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Create a new movie ticket booking
 * @route  POST /api/bookings
 */
exports.createBooking = async (req, res, next) => {
  try {
    const ticketCount = Number(req.body.ticketCount) || (req.body.seatNumbers ? req.body.seatNumbers.length : 1);
    const ticketPrice = Number(req.body.ticketPrice) || 16.50;
    const totalAmount = parseFloat((ticketCount * ticketPrice).toFixed(2));

    const newBooking = await Booking.create({
      ...req.body,
      ticketCount,
      ticketPrice,
      totalAmount
    });

    res.status(201).json({
      success: true,
      message: 'Movie ticket booked successfully in MongoDB!',
      data: newBooking
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Update full movie booking details
 * @route  PUT /api/bookings/:id
 */
exports.updateBooking = async (req, res, next) => {
  try {
    const ticketCount = Number(req.body.ticketCount) || (req.body.seatNumbers ? req.body.seatNumbers.length : undefined);
    const ticketPrice = Number(req.body.ticketPrice);
    
    const updatePayload = { ...req.body };
    if (ticketCount && ticketPrice) {
      updatePayload.totalAmount = parseFloat((ticketCount * ticketPrice).toFixed(2));
    }

    const updated = await Booking.findOneAndUpdate(
      findBookingQuery(req.params.id),
      updatePayload,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Cannot update. Booking with ID '${req.params.id}' was not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Movie ticket booking updated successfully!',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Quick patch booking status (Confirmed, Checked-In, Completed, Cancelled)
 * @route  PATCH /api/bookings/:id/status
 */
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status field is required in request body.'
      });
    }

    const updated = await Booking.findOneAndUpdate(
      findBookingQuery(req.params.id),
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Booking with ID '${req.params.id}' was not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Booking status updated to '${status}' successfully!`,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete / Cancel movie ticket booking
 * @route  DELETE /api/bookings/:id
 */
exports.deleteBooking = async (req, res, next) => {
  try {
    const deleted = await Booking.findOneAndDelete(findBookingQuery(req.params.id));

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Cannot delete. Booking with ID '${req.params.id}' was not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Ticket '${deleted.customId || deleted._id}' for ${deleted.customerName} (${deleted.movieTitle}) was deleted from MongoDB.`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Seed demo movie bookings into MongoDB
 * @route  POST /api/bookings/seed
 */
exports.seedData = async (req, res, next) => {
  try {
    await Booking.deleteMany({});
    const created = await Booking.insertMany(SEED_BOOKINGS);

    if (res) {
      return res.status(201).json({
        success: true,
        message: 'Database successfully seeded with demo movie bookings!',
        count: created.length,
        data: created
      });
    }
    console.log(`[Seed] Seeded ${created.length} movie bookings into MongoDB.`);
  } catch (error) {
    if (next) return next(error);
    console.error('[Seed Error]:', error);
  }
};
