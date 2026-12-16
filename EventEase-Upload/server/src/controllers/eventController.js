const Event = require('../models/Event');
const Registration = require('../models/Registration');

exports.getEvents = async (req, res) => {
  try {
    const { category, search, featured, status, sort } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (featured === 'true') {
      filter.isFeatured = true;
    }
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { shortDescription: regex },
        { venue: regex },
        { category: regex },
        { organizerClub: regex },
      ];
    }

    let sortObj = { date: 1 };
    if (sort === 'popular') sortObj = { registeredCount: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };

    const events = await Event.find(filter).sort(sortObj);
    res.json({ events });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load events.' });
  }
};

exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { slug: id };
    const event = await Event.findOne(query);

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    res.json({ event });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch event details.' });
  }
};

exports.createEvent = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      createdBy: req.user._id,
    };
    const event = await Event.create(payload);
    res.status(201).json({
      message: 'Event created successfully.',
      event,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors)[0]?.message || 'Invalid event data';
      return res.status(400).json({ message: firstMsg });
    }
    res.status(500).json({ message: 'Failed to create event.' });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    res.json({
      message: 'Event updated successfully.',
      event,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors)[0]?.message || 'Invalid event data';
      return res.status(400).json({ message: firstMsg });
    }
    res.status(500).json({ message: 'Failed to update event.' });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    await Registration.deleteMany({ event: id });
    res.json({ message: 'Event and associated registrations deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete event.' });
  }
};
