const mongoose = require('mongoose');
const Appointment = require('../models/appointment.model');

// Initial seed appointments
const SEED_DATA = [
  {
    customId: 'APT-1001',
    patientName: 'Alexander Hayes',
    patientAge: 42,
    patientGender: 'Male',
    patientPhone: '+1 (555) 234-8901',
    patientEmail: 'alex.hayes@example.com',
    departmentId: 'cardiology',
    departmentName: 'Cardiology',
    doctorId: 'dr-sarah-jenkins',
    doctorName: 'Dr. Sarah Jenkins',
    appointmentDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    appointmentTime: '10:00 AM',
    reason: 'Routine ECG checkup and mild chest tightness after exercise',
    isEmergency: false,
    status: 'Scheduled'
  },
  {
    customId: 'APT-1002',
    patientName: 'Seraphina Vance',
    patientAge: 29,
    patientGender: 'Female',
    patientPhone: '+1 (555) 890-1234',
    patientEmail: 'seraphina.v@example.com',
    departmentId: 'neurology',
    departmentName: 'Neurology',
    doctorId: 'dr-elena-rostova',
    doctorName: 'Dr. Elena Rostova',
    appointmentDate: new Date().toISOString().split('T')[0],
    appointmentTime: '02:30 PM',
    reason: 'Persistent migraine accompanied by visual aura for 3 days',
    isEmergency: true,
    status: 'In-Progress'
  },
  {
    customId: 'APT-1003',
    patientName: 'Ethan Reynolds',
    patientAge: 19,
    patientGender: 'Male',
    patientPhone: '+1 (555) 456-7890',
    patientEmail: 'ethan.r@example.com',
    departmentId: 'orthopedics',
    departmentName: 'Orthopedics',
    doctorId: 'dr-david-chen',
    doctorName: 'Dr. David Chen',
    appointmentDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    appointmentTime: '11:15 AM',
    reason: 'Right ankle ligament sprain during basketball practice',
    isEmergency: false,
    status: 'Completed'
  },
  {
    customId: 'APT-1004',
    patientName: 'Emma Watson',
    patientAge: 7,
    patientGender: 'Female',
    patientPhone: '+1 (555) 345-6789',
    patientEmail: 'parent.watson@example.com',
    departmentId: 'pediatrics',
    departmentName: 'Pediatrics',
    doctorId: 'dr-sophia-martinez',
    doctorName: 'Dr. Sophia Martinez',
    appointmentDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    appointmentTime: '09:00 AM',
    reason: 'Annual developmental milestones checkup and vaccination',
    isEmergency: false,
    status: 'Scheduled'
  }
];

// Helper to find by _id or customId
const findAppointmentQuery = (identifier) => {
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    return { $or: [{ _id: identifier }, { customId: identifier }] };
  }
  return { customId: identifier };
};

/**
 * @desc   Get all appointments with search & filter options
 * @route  GET /api/appointments
 */
exports.getAllAppointments = async (req, res, next) => {
  try {
    const { status, departmentId, doctorId, isEmergency, date, search } = req.query;
    const filter = {};

    if (status && status !== 'ALL') {
      filter.status = status;
    }
    if (departmentId && departmentId !== 'ALL') {
      filter.departmentId = departmentId;
    }
    if (doctorId) {
      filter.doctorId = doctorId;
    }
    if (isEmergency !== undefined) {
      filter.isEmergency = isEmergency === 'true';
    }
    if (date) {
      filter.appointmentDate = date;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { patientName: regex },
        { doctorName: regex },
        { departmentName: regex },
        { customId: regex },
        { patientPhone: regex }
      ];
    }

    const appointments = await Appointment.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get aggregated statistics of appointments
 * @route  GET /api/appointments/stats
 */
exports.getAppointmentStats = async (req, res, next) => {
  try {
    const total = await Appointment.countDocuments();
    const scheduled = await Appointment.countDocuments({ status: 'Scheduled' });
    const inProgress = await Appointment.countDocuments({ status: 'In-Progress' });
    const completed = await Appointment.countDocuments({ status: 'Completed' });
    const cancelled = await Appointment.countDocuments({ status: 'Cancelled' });
    const emergencies = await Appointment.countDocuments({ isEmergency: true, status: { $ne: 'Cancelled' } });

    res.status(200).json({
      success: true,
      data: {
        total,
        scheduled,
        inProgress,
        completed,
        cancelled,
        emergencies
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get a single appointment by ID (or customId)
 * @route  GET /api/appointments/:id
 */
exports.getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findOne(findAppointmentQuery(req.params.id));

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: `Appointment with ID '${req.params.id}' was not found in the database.`
      });
    }

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Create a new appointment record
 * @route  POST /api/appointments
 */
exports.createAppointment = async (req, res, next) => {
  try {
    const newAppointment = await Appointment.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully in MongoDB!',
      data: newAppointment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Update full appointment details
 * @route  PUT /api/appointments/:id
 */
exports.updateAppointment = async (req, res, next) => {
  try {
    const updated = await Appointment.findOneAndUpdate(
      findAppointmentQuery(req.params.id),
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Cannot update. Appointment with ID '${req.params.id}' was not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Appointment record updated successfully!',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Patch appointment status (e.g. Scheduled, In-Progress, Completed, Cancelled)
 * @route  PATCH /api/appointments/:id/status
 */
exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status field is required in request body.'
      });
    }

    const updated = await Appointment.findOneAndUpdate(
      findAppointmentQuery(req.params.id),
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: `Appointment with ID '${req.params.id}' was not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Appointment status updated to '${status}' successfully!`,
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete / Cancel an appointment
 * @route  DELETE /api/appointments/:id
 */
exports.deleteAppointment = async (req, res, next) => {
  try {
    const deleted = await Appointment.findOneAndDelete(findAppointmentQuery(req.params.id));

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Cannot delete. Appointment with ID '${req.params.id}' was not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Appointment '${deleted.customId || deleted._id}' for ${deleted.patientName} was deleted successfully from MongoDB.`
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Seed default appointments into database
 * @route  POST /api/appointments/seed
 */
exports.seedData = async (req, res, next) => {
  try {
    await Appointment.deleteMany({});
    const created = await Appointment.insertMany(SEED_DATA);

    if (res) {
      return res.status(201).json({
        success: true,
        message: 'Database successfully seeded with default appointments!',
        count: created.length,
        data: created
      });
    }
    console.log(`[Seed] Seeded ${created.length} appointments into MongoDB.`);
  } catch (error) {
    if (next) return next(error);
    console.error('[Seed Error]:', error);
  }
};
