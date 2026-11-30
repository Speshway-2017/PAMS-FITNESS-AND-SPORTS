const mongoose = require('mongoose');
const User = require('../../../../models/User');
const Trainer = require('../../../../models/Trainer');

// GET /api/trainers - Retrieve only genuine registered gym/fitness trainers/coaches (Exclude sports coaches)
const getAllTrainers = async (req, res) => {
  try {
    // Only fetch trainers/coaches added by admin from User collection (case-insensitive role: 'trainer', 'coach')
    const rawTrainers = await User.find({
      role: { $regex: /^(trainer|coach)$/i },
      email: { $nin: ['trainer@titangym.com', 'trainer@example.com'] },
    })
      .select('-password')
      .lean()
      .exec()
      .catch(() => []);

    // Filter out sports trainers and dummy/deleted trainers
    const isSportsTrainerRecord = (t) => {
      if (!t) return false;
      const domain = String(t.adminDomain || t.assignedService || t.department || t.discipline || '').toLowerCase().trim();
      if (domain === 'sports' || domain.includes('sport')) return true;
      const spec = String(t.specialization || t.spec || t.specialty || '').toLowerCase().trim();
      const sport = String(t.sport || '').toLowerCase().trim();
      const sportsKeywords = [
        'badminton', 'cricket', 'football', 'soccer', 'tennis', 'table tennis',
        'swimming', 'basketball', 'pickleball', 'turf', 'court', 'aquatics',
        'athletics', 'bwf', 'bcci', 'uefa', 'sports'
      ];
      if (sportsKeywords.some((k) => spec.includes(k) || sport.includes(k))) return true;
      if (Array.isArray(t.assignedSports) && t.assignedSports.length > 0) return true;
      const name = String(t.name || '').toLowerCase().trim();
      if (name === 'ravi' || name === 'sonu' || name === 'rahul') return true;
      return false;
    };

    const isSeededDummyOrDeleted = (t) => {
      if (!t || !t.name) return true;
      const n = String(t.name).toLowerCase().trim();
      const email = String(t.email || '').toLowerCase().trim();
      if (email === 'rahul@gmail.com' || (n === 'rahul' && String(t.phone || '').includes('9828273828'))) return true;
      const dummyNames = ['vikram rajput', 'marcus vance', 'ananya roy', 'david miller', 'elena rostova', 'rahul sharma', 'sneha verma', 'arjun kapoor'];
      return dummyNames.includes(n);
    };

    const gymTrainers = rawTrainers.filter((t) => !isSportsTrainerRecord(t) && !isSeededDummyOrDeleted(t));

    const formattedUsers = gymTrainers.map((t, idx) => ({
      id: t._id.toString(),
      userId: t._id.toString(),
      displayId: t.displayId || `TRN-${501 + idx}`,
      name: t.name,
      displayName: (t.name || 'TRAINER').split(' ')[0].toUpperCase(),
      email: t.email,
      phone: t.phone && t.phone !== 'N/A' ? t.phone : 'N/A',
      role: 'trainer',
      avatar: t.avatar || '',
      spec: t.specialization || t.spec || 'Strength & Conditioning Master',
      roleTitle: t.specialization || t.spec || 'Strength & Conditioning Master',
      discipline: (t.specialization || t.spec || 'STRENGTH').split(' ')[0].toUpperCase(),
      experience: t.experience || '6+ Years Experience',
      shift: t.shift || '06:00 AM - 02:00 PM',
      room: t.assignedRoom || 'Main Strength & Conditioning Arena',
      days: t.workingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      rating: String(t.rating || '4.9'),
      reviews: String(t.reviews || '120+'),
      pricePerSession: t.pricePerSession || '₹999',
      price: 999,
      bio: t.bio || 'Specialized in compound strength biomechanics, progressive overload hypertrophy programming, and athletic power building.',
      image: t.avatar || t.image || 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=400&q=80',
      badge: 'Certified Coach',
      tag: 'STRENGTH & POWER',
      slots: ['06:00 AM - 07:30 AM', '08:00 AM - 09:30 AM', '05:30 PM - 07:00 PM', '07:30 PM - 09:00 PM'],
    }));

    res.status(200).json({ status: 'success', data: formattedUsers });
  } catch (err) {
    console.error('Error fetching trainers:', err);
    res.status(500).json({ status: 'error', message: 'Failed to fetch trainers' });
  }
};

// PUT /api/users/:id/assign-trainer - Direct Assign Trainer endpoint
const assignTrainer = async (req, res) => {
  try {
    const { trainerId, trainerName } = req.body;
    if (!trainerName) {
      return res.status(400).json({ status: 'error', message: 'Trainer name is required' });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          assignedTrainer: trainerId ? String(trainerId) : null,
          assignedTrainerName: trainerName,
        },
      },
      { new: true }
    ).select('-password');

    if (!updated) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    res.status(200).json({
      status: 'success',
      message: `Successfully assigned Coach ${trainerName} to athlete`,
      data: updated,
    });
  } catch (error) {
    console.error('Assign trainer endpoint error:', error);
    res.status(500).json({ status: 'error', message: error.message || 'Failed to assign trainer' });
  }
};

// PUT /api/users/:id/coaching-data - Update customer workout plan, diet plan, notes & progress (Protected: Trainer & Admin)
const updateCoachingData = async (req, res) => {
  try {
    const { workoutPlan, dietPlan, trainerNotes, progress } = req.body;
    const updateFields = {};

    if (workoutPlan) updateFields.workoutPlan = workoutPlan;
    if (dietPlan) updateFields.dietPlan = dietPlan;
    if (trainerNotes) updateFields.trainerNotes = trainerNotes;
    if (progress) updateFields.progress = progress;

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ status: 'error', message: 'Athlete not found' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Athlete coaching telemetry updated successfully!',
      data: updatedUser,
    });
  } catch (error) {
    console.error('Update coaching data error:', error);
    res.status(500).json({ status: 'error', message: error.message || 'Failed to update coaching data' });
  }
};

// POST /api/users/:id/chat-message - Send a coach/athlete chat message
const sendChatMessage = async (req, res) => {
  try {
    const { text, sender, senderName } = req.body;
    if (!text) {
      return res.status(400).json({ status: 'error', message: 'Message text is required' });
    }

    const newMsg = {
      sender: sender || 'coach',
      senderName: senderName || req.user.name,
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timestamp: new Date(),
    };

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $push: { chatMessages: newMsg } },
      { new: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ status: 'error', message: 'Athlete not found' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Message sent successfully',
      data: newMsg,
    });
  } catch (error) {
    console.error('Send chat message error:', error);
    res.status(500).json({ status: 'error', message: error.message || 'Failed to send message' });
  }
};

// PUT /api/users/:id/shift - Update trainer shift timings, working days, and arena (Protected: Admin, Receptionist, Trainer)
const updateShift = async (req, res) => {
  try {
    const { id } = req.params;
    const { shift, room, days, specialization, breakTime } = req.body;

    const updateFields = {};
    if (shift) updateFields.shift = shift;
    if (room) updateFields.assignedRoom = room;
    if (days) updateFields.workingDays = days;
    if (specialization) updateFields.specialization = specialization;
    if (breakTime) updateFields.breakTime = breakTime;

    let updated = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      updated = await User.findByIdAndUpdate(
        id,
        { $set: updateFields },
        { new: true }
      ).select('-password');
    }

    if (!updated) {
      updated = await User.findOneAndUpdate(
        { $or: [{ email: id }, { name: new RegExp(`^${id}$`, 'i') }] },
        { $set: updateFields },
        { new: true }
      ).select('-password');
    }

    if (!updated) {
      return res.status(404).json({ status: 'error', message: 'Trainer not found in database' });
    }

    res.status(200).json({
      status: 'success',
      message: `Shift timings updated successfully to ${shift}`,
      data: updated,
    });
  } catch (error) {
    console.error('Update shift error:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

module.exports = {
  getAllTrainers,
  assignTrainer,
  updateCoachingData,
  sendChatMessage,
  updateShift,
};
