const ContactMessage = require('../models/ContactMessage');

exports.submitContact = async (req, res) => {
  try {
    const { fullName, email, subject, message } = req.body;

    if (!fullName || !email || !subject || !message) {
      return res.status(400).json({ message: 'All contact form fields are required.' });
    }

    const contact = await ContactMessage.create({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    });

    res.status(201).json({
      message: "Thanks for reaching out! Our campus events team will reply within 24 hours.",
      contact,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors)[0]?.message || 'Please check your input fields.';
      return res.status(400).json({ message: firstMsg });
    }
    res.status(500).json({ message: 'Failed to send your message. Please try again.' });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load contact messages.' });
  }
};

exports.updateMessageStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Message not found.' });
    }
    res.json({ message: 'Message status updated.', contact: updated });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update message status.' });
  }
};
