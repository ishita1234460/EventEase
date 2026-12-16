const Event = require('../models/Event');
const Registration = require('../models/Registration');
const User = require('../models/User');

exports.registerForEvent = async (req, res) => {
  try {
    const { eventId, fullName, email, studentId, department, phone, teamName, notes } = req.body;

    if (!eventId) {
      return res.status(400).json({ message: 'Event ID is required.' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }
    if (event.status === 'cancelled' || event.status === 'completed') {
      return res.status(400).json({ message: 'Registration is closed for this event.' });
    }

    const existing = await Registration.findOne({
      event: eventId,
      user: req.user._id,
      status: { $ne: 'Cancelled' },
    });

    if (existing) {
      return res.status(409).json({
        message: 'You are already registered for this event.',
        registration: existing,
      });
    }

    const seatsRemaining = event.capacity - event.registeredCount;
    const assignedStatus = seatsRemaining > 0 ? 'Confirmed' : 'Waitlisted';

    const registration = await Registration.create({
      event: eventId,
      user: req.user._id,
      fullName: (fullName || req.user.name).trim(),
      email: (email || req.user.email).toLowerCase().trim(),
      studentId: (studentId || req.user.studentId || 'EE-2026-0001').trim(),
      department: (department || req.user.department || 'Computer Science').trim(),
      phone: (phone || req.user.phone || '').trim(),
      teamName: (teamName || '').trim(),
      notes: (notes || '').trim(),
      status: assignedStatus,
    });

    if (assignedStatus === 'Confirmed') {
      event.registeredCount += 1;
      await event.save();
    }

    const populated = await Registration.findById(registration._id).populate('event');

    res.status(201).json({
      message:
        assignedStatus === 'Confirmed'
          ? `Spot confirmed! Your ticket code is ${registration.ticketCode}.`
          : 'Event is currently at capacity — you have been added to the waitlist.',
      registration: populated,
      event,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors)[0]?.message || 'Invalid registration data';
      return res.status(400).json({ message: firstMsg });
    }
    res.status(500).json({ message: 'Failed to complete registration.' });
  }
};

exports.getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user._id })
      .populate('event')
      .sort({ createdAt: -1 });

    res.json({ registrations });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load your registrations.' });
  }
};

exports.cancelMyRegistration = async (req, res) => {
  try {
    const registration = await Registration.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!registration) {
      return res.status(404).json({ message: 'Registration not found.' });
    }

    if (registration.status === 'Cancelled') {
      return res.status(400).json({ message: 'Registration is already cancelled.' });
    }

    const wasConfirmed = registration.status === 'Confirmed';
    registration.status = 'Cancelled';
    await registration.save();

    if (wasConfirmed) {
      await Event.findByIdAndUpdate(registration.event, {
        $inc: { registeredCount: -1 },
      });
    }

    res.json({ message: 'Registration cancelled successfully.', registration });
  } catch (error) {
    res.status(500).json({ message: 'Failed to cancel registration.' });
  }
};

exports.getAllRegistrations = async (req, res) => {
  try {
    const { status, eventId } = req.query;
    const filter = {};
    if (status && status !== 'All') filter.status = status;
    if (eventId && eventId !== 'All') filter.event = eventId;

    const registrations = await Registration.find(filter)
      .populate('event', 'title category date venue image')
      .populate('user', 'name email studentId department')
      .sort({ createdAt: -1 });

    res.json({ registrations });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch registrations.' });
  }
};

exports.updateRegistrationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['Confirmed', 'Pending', 'Waitlisted', 'Attended', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const reg = await Registration.findById(req.params.id);
    if (!reg) {
      return res.status(404).json({ message: 'Registration not found.' });
    }

    const prevConfirmed = reg.status === 'Confirmed' || reg.status === 'Attended';
    const nextConfirmed = status === 'Confirmed' || status === 'Attended';

    reg.status = status;
    await reg.save();

    if (!prevConfirmed && nextConfirmed) {
      await Event.findByIdAndUpdate(reg.event, { $inc: { registeredCount: 1 } });
    } else if (prevConfirmed && !nextConfirmed) {
      await Event.findByIdAndUpdate(reg.event, { $inc: { registeredCount: -1 } });
    }

    const updated = await Registration.findById(reg._id)
      .populate('event', 'title category date venue image')
      .populate('user', 'name email studentId department');

    res.json({ message: `Registration marked as ${status}.`, registration: updated });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update registration status.' });
  }
};

exports.getPublicStats = async (req, res) => {
  try {
    const [totalEvents, totalStudents, totalRegistrations] = await Promise.all([
      Event.countDocuments(),
      User.countDocuments({ role: 'student' }),
      Registration.countDocuments({ status: { $ne: 'Cancelled' } }),
    ]);

    const events = await Event.find().select('registeredCount');
    const aggregateParticipants = events.reduce((acc, ev) => acc + (ev.registeredCount || 0), 0);

    res.json({
      stats: {
        totalEvents: Math.max(totalEvents, 8),
        activeStudents: Math.max(totalStudents + 2400, 2400),
        totalRegistrations: Math.max(totalRegistrations + aggregateParticipants, aggregateParticipants),
        dbEventsCount: totalEvents,
        dbStudentsCount: totalStudents,
        dbRegistrationsCount: totalRegistrations,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch platform stats.' });
  }
};

exports.getAdminAnalytics = async (req, res) => {
  try {
    const [events, students, registrations] = await Promise.all([
      Event.find().sort({ date: 1 }),
      User.find({ role: 'student' }).select('-password'),
      Registration.find().populate('event', 'title category'),
    ]);

    const categoryMap = {};
    events.forEach((ev) => {
      if (!categoryMap[ev.category]) {
        categoryMap[ev.category] = { category: ev.category, events: 0, registrations: 0, capacity: 0 };
      }
      categoryMap[ev.category].events += 1;
      categoryMap[ev.category].registrations += ev.registeredCount || 0;
      categoryMap[ev.category].capacity += ev.capacity || 0;
    });

    const statusBreakdown = ['Confirmed', 'Pending', 'Waitlisted', 'Attended', 'Cancelled'].map((status) => ({
      name: status,
      value: registrations.filter((r) => r.status === status).length,
    }));

    const topEvents = [...events]
      .sort((a, b) => (b.registeredCount || 0) - (a.registeredCount || 0))
      .slice(0, 6)
      .map((ev) => ({
        name: ev.title.split('–')[0].trim(),
        registered: ev.registeredCount || 0,
        capacity: ev.capacity || 0,
      }));

    res.json({
      summary: {
        totalEvents: events.length,
        totalStudents: students.length,
        totalRegistrations: registrations.filter((r) => r.status !== 'Cancelled').length,
        totalSeatBookings: events.reduce((sum, ev) => sum + (ev.registeredCount || 0), 0),
        upcomingEvents: events.filter((ev) => ev.status === 'upcoming').length,
      },
      categoryBreakdown: Object.values(categoryMap),
      statusBreakdown,
      topEvents,
      students,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load admin analytics.' });
  }
};
