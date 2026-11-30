const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const Service = require('../models/Service');
const FitnessService = require('../models/FitnessService');
const SportsService = require('../models/SportsService');
const Court = require('../models/Court');
const ActivityLog = require('../models/ActivityLog');
const { emitSocketEvent } = require('../socket');

// @desc    Get all services (supports separated collections for fitness and sports)
// @route   GET /api/services
// @access  Public / Admin
const getAllServices = async (req, res) => {
  try {
    const { category, status, search } = req.query;
    let query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: escapeRegex(search), $options: 'i' } },
        { tagline: { $regex: escapeRegex(search), $options: 'i' } },
      ];
    }

    let services = [];

    if (category === 'sports') {
      let sportsFromModel = await SportsService.find(query).sort({ createdAt: -1 });
      let generalSports = await Service.find({ ...query, category: { $in: ['sports', 'badminton', 'cricket', 'football', 'swimming', 'basketball', 'tennis', 'Indoor Courts', 'Outdoor Turf', 'Aquatics', 'Championship Arena'] } }).sort({ createdAt: -1 });

      if (sportsFromModel.length === 0 && generalSports.length === 0 && (!status || status === 'all' || status === 'Active' || status === 'active') && !search) {
        try {
          const DEFAULT_INITIAL_SPORTS = [
            {
              name: 'Badminton',
              sport: 'Badminton',
              category: 'Indoor Courts',
              surface: 'BWF Certified Synthetic Floor',
              courts: 0,
              pricePerHour: 500,
              peakPricePerHour: 700,
              badge: 'BWF Certified',
              imageKey: 'badminton',
              timings: '05:30 AM – 11:00 PM',
              capacity: 16,
              status: 'Active',
              description: 'BWF-certified wooden synthetic courts with anti-glare pro lighting.',
              slots: ['06:00 AM', '07:00 AM', '08:00 AM', '09:00 AM', '10:00 AM', '04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'],
            },
          ];
          sportsFromModel = await SportsService.insertMany(DEFAULT_INITIAL_SPORTS);
        } catch (seedErr) {
          console.warn('Auto-seed sports services notice:', seedErr.message);
        }
      }

      // Deduplicate by ID/name
      const map = new Map();
      sportsFromModel.forEach(s => map.set(s._id.toString(), s));
      generalSports.forEach(s => {
        if (!map.has(s._id.toString()) && !Array.from(map.values()).some(v => v.name === s.name)) {
          map.set(s._id.toString(), s);
        }
      });
      services = Array.from(map.values());
    } else if (category === 'fitness') {
      let [fitnessFromModel, generalFitness] = await Promise.all([
        FitnessService.find(query).sort({ createdAt: -1 }),
        Service.find({ ...query, category: { $in: ['fitness', 'gym', 'yoga', 'dance', 'wellness', 'zumba', 'cardio', 'crossfit'] } }).sort({ createdAt: -1 }),
      ]);

      if (fitnessFromModel.length === 0 && generalFitness.length === 0 && Object.keys(query).length === 0) {
        try {
          const DEFAULT_INITIAL_FITNESS = [
            {
              name: 'GYM & STRENGTH TRAINING',
              category: 'fitness',
              icon: 'dumbbell',
              tagline: 'HYPERTROPHY, FREE WEIGHTS & POWERLIFTING ARENA',
              description: 'Full-body hypertrophy, Olympic barbells, plate-loaded machines, and advanced strength conditioning.',
              timings: '06:00 AM – 10:00 PM',
              capacity: 50,
              dayPassPrice: 299,
              monthlyPrice: 2499,
              trainerName: 'Senior Strength Coach',
              status: 'active',
            },
            {
              name: 'ZUMBA FITNESS STUDIO',
              category: 'fitness',
              icon: 'zumba',
              tagline: 'HIGH-ENERGY LATIN CARDIO, DANCE WORKOUTS & TONING',
              description: 'High-intensity Latin dance choreography, cardio burnout, rhythmic toning, and full-body aerobic fitness.',
              timings: '07:00 AM – 09:00 PM',
              capacity: 35,
              dayPassPrice: 349,
              monthlyPrice: 2199,
              trainerName: 'Certified Zumba Specialist',
              status: 'active',
            },
            {
              name: 'CARDIO & HIIT ZONE',
              category: 'fitness',
              icon: 'cardio',
              tagline: 'TREADMILL SPRINTS, ROWERS, ASSAULT BIKES & METABOLIC CIRCUITS',
              description: 'Commercial curve treadmills, Concept2 rowing ergometers, assault air bikes, and heart-rate zone conditioning.',
              timings: '06:00 AM – 10:00 PM',
              capacity: 40,
              dayPassPrice: 249,
              monthlyPrice: 1999,
              trainerName: 'Endurance Performance Coach',
              status: 'active',
            },
            {
              name: 'CROSSFIT & FUNCTIONAL ARENA',
              category: 'fitness',
              icon: 'crossfit',
              tagline: 'OLYMPIC LIFTING, KETTLEBELLS, SLED PUSHES & CALISTHENICS',
              description: 'Functional rig cage, gymnastics rings, medicine ball slams, plyometric boxes, kettlebell complexes, and daily WOD sessions.',
              timings: '06:00 AM – 09:30 PM',
              capacity: 30,
              dayPassPrice: 399,
              monthlyPrice: 2999,
              trainerName: 'Level-2 CrossFit Instructor',
              status: 'active',
            },
            {
              name: 'YOGA & MINDFULNESS SANCTUARY',
              category: 'fitness',
              icon: 'yoga',
              tagline: 'VINYASA FLOW, HATHA ALIGNMENT, FLEXIBILITY & PRANAYAMA',
              description: 'Serene bamboo floor studio, restorative Yin yoga, Ashtanga flow, core balance, and guided mindfulness meditation.',
              timings: '06:00 AM – 08:30 PM',
              capacity: 30,
              dayPassPrice: 299,
              monthlyPrice: 2299,
              trainerName: 'Master Yoga Acharya',
              status: 'active',
            },
          ];
          fitnessFromModel = await FitnessService.insertMany(DEFAULT_INITIAL_FITNESS);
        } catch (seedErr) {
          console.warn('Auto-seed fitness subservices notice:', seedErr.message);
        }
      }

      const map = new Map();
      fitnessFromModel.forEach(s => map.set(s._id.toString(), s));
      generalFitness.forEach(s => {
        if (!map.has(s._id.toString()) && !Array.from(map.values()).some(v => v.name === s.name)) {
          map.set(s._id.toString(), s);
        }
      });
      services = Array.from(map.values());
    } else {
      const [fit, sport, gen] = await Promise.all([
        FitnessService.find(query).sort({ createdAt: -1 }),
        SportsService.find(query).sort({ createdAt: -1 }),
        Service.find(query).sort({ createdAt: -1 }),
      ]);
      const map = new Map();
      [...fit, ...sport, ...gen].forEach(s => {
        if (!map.has(s._id.toString()) && !Array.from(map.values()).some(v => v.name === s.name)) {
          map.set(s._id.toString(), s);
        }
      });
      services = Array.from(map.values());
    }

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    console.error('Error fetching services:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch services',
      error: error.message,
    });
  }
};

// @desc    Get single service by ID
// @route   GET /api/services/:id
// @access  Public / Admin
const getServiceById = async (req, res) => {
  try {
    let service = await SportsService.findById(req.params.id) ||
                  await FitnessService.findById(req.params.id) ||
                  await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.status(200).json({ success: true, data: service });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving service', error: error.message });
  }
};

// @desc    Create new service (stored in respective FitnessService or SportsService collection)
// @route   POST /api/services
// @access  Super Admin / Admin
const createService = async (req, res) => {
  try {
    const {
      name,
      icon,
      category,
      tagline,
      description,
      timings,
      capacity,
      dayPassPrice,
      monthlyPrice,
      trainerName,
      status,
      features,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Service name is required' });
    }

    const isSportCategory =
      category === 'sports' ||
      category === 'Indoor Courts' ||
      category === 'Outdoor Turf' ||
      category === 'Aquatics' ||
      category === 'Championship Arena' ||
      Boolean(req.body.sport);

    const payload = {
      name: name.trim(),
      sport: req.body.sport || name.trim() || 'Badminton',
      surface: req.body.surface || 'Standard Synthetic Floor',
      courts: typeof req.body.courts !== 'undefined' ? Number(req.body.courts) : 0,
      pricePerHour: Number(req.body.pricePerHour) || 500,
      peakPricePerHour: Number(req.body.peakPricePerHour) || (Number(req.body.pricePerHour) || 500) + 200,
      icon: icon || (isSportCategory ? (req.body.sport || name.trim() || 'badminton').toLowerCase() : 'dumbbell'),
      category: category || (isSportCategory ? 'Indoor Courts' : 'fitness'),
      tagline: tagline || req.body.surface || '',
      description: description || '',
      timings: timings || '06:00 AM - 10:00 PM',
      capacity: typeof capacity !== 'undefined' ? Number(capacity) : 0,
      dayPassPrice: Number(dayPassPrice) || 299,
      monthlyPrice: Number(monthlyPrice) || 2499,
      trainerName: trainerName || 'Assigned Instructor',
      status: status || 'Active',
      features: Array.isArray(features) ? features : (typeof features === 'string' ? features.split(',').map(s => s.trim()).filter(Boolean) : []),
      badge: req.body.badge || '',
      image: req.body.image || '',
      imageKey: req.body.imageKey || '',
      slots: Array.isArray(req.body.slots) ? req.body.slots : (typeof req.body.slots === 'string' ? req.body.slots.split(',').map(s => s.trim()).filter(Boolean) : []),
    };

    let service;
    if (isSportCategory) {
      service = await SportsService.create(payload);
      try { await Service.create(payload); } catch (e) {}
    } else {
      service = await FitnessService.create(payload);
      try { await Service.create(payload); } catch (e) {}
    }

    try {
      await ActivityLog.create({
        action: 'CREATE_SERVICE',
        category: isSportCategory ? 'Sports Services' : 'Fitness Services',
        performedBy: req.user?.email || 'Super Admin',
        details: `Created new service: "${service.name}" in ${isSportCategory ? 'sports_services' : 'fitness_services'} table`,
      });
    } catch (e) {}

    // Emit real-time Socket.IO notification
    if (isSportCategory) {
      emitSocketEvent('sportsUpdated', {
        action: 'create',
        sport: service,
        id: service._id,
      });
      emitSocketEvent('pricingUpdated', {
        type: 'sport',
        id: service._id,
        name: service.name,
        pricePerHour: service.pricePerHour,
        peakPricePerHour: service.peakPricePerHour,
        dayPassPrice: service.dayPassPrice,
        monthlyPrice: service.monthlyPrice,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      data: service,
    });
  } catch (error) {
    console.error('Error creating service:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to create service',
      error: error.message,
    });
  }
};

// @desc    Update existing service
// @route   PUT /api/services/:id
// @access  Super Admin / Admin
const updateService = async (req, res) => {
  try {
    if (req.body.features && typeof req.body.features === 'string') {
      req.body.features = req.body.features.split(',').map(s => s.trim()).filter(Boolean);
    }

    let service = await SportsService.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!service) {
      service = await FitnessService.findByIdAndUpdate(req.params.id, req.body, { new: true });
    }
    if (!service) {
      service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    } else {
      try {
        await Service.findOneAndUpdate({ name: service.name }, req.body);
      } catch (e) {}
    }

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    try {
      await ActivityLog.create({
        action: 'UPDATE_SERVICE',
        category: 'Services',
        performedBy: req.user?.email || 'Super Admin',
        details: `Updated service details for "${service.name}"`,
      });
    } catch (e) {}

    // Emit real-time Socket.IO notification
    const isSport =
      service.category === 'sports' ||
      service.category === 'Indoor Courts' ||
      service.category === 'Outdoor Turf' ||
      Boolean(service.sport);

    if (isSport) {
      emitSocketEvent('sportsUpdated', {
        action: 'update',
        sport: service,
        id: service._id,
      });
      emitSocketEvent('pricingUpdated', {
        type: 'sport',
        id: service._id,
        name: service.name,
        pricePerHour: service.pricePerHour,
        peakPricePerHour: service.peakPricePerHour,
        dayPassPrice: service.dayPassPrice,
        monthlyPrice: service.monthlyPrice,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Service updated successfully',
      data: service,
    });
  } catch (error) {
    console.error('Error updating service:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to update service',
      error: error.message,
    });
  }
};

// @desc    Delete service
// @route   DELETE /api/services/:id
// @access  Super Admin / Admin
const deleteService = async (req, res) => {
  try {
    const deletedSports = await SportsService.findByIdAndDelete(req.params.id);
    const deletedFitness = await FitnessService.findByIdAndDelete(req.params.id);
    const deletedGen = await Service.findByIdAndDelete(req.params.id);
    const deleted = deletedSports || deletedFitness || deletedGen;

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    if (deleted.name) {
      try {
        await Service.deleteMany({ name: deleted.name });
        await SportsService.deleteMany({ name: deleted.name });
      } catch (e) {}
    }

    try {
      await ActivityLog.create({
        action: 'DELETE_SERVICE',
        category: 'Services',
        performedBy: req.user?.email || 'Super Admin',
        details: `Deleted service "${deleted.name}"`,
      });
    } catch (e) {}

    // Emit real-time Socket.IO notification and cascade court deletions
    const isSport =
      deleted.category === 'sports' ||
      deleted.category === 'Indoor Courts' ||
      deleted.category === 'Outdoor Turf' ||
      Boolean(deleted.sport);

    if (isSport) {
      try {
        await Court.deleteMany({
          $or: [
            { sport: { $regex: new RegExp(`^${escapeRegex(deleted.name)}$`, 'i') } },
            { facility: { $regex: new RegExp(`^${escapeRegex(deleted.name)}$`, 'i') } },
          ],
        });
      } catch (e) {}

      emitSocketEvent('sportsUpdated', {
        action: 'delete',
        id: req.params.id,
        name: deleted.name,
      });
      emitSocketEvent('courtsUpdated', {
        action: 'deleteBySport',
        sportName: deleted.name,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Service deleted successfully',
      data: { id: req.params.id },
    });
  } catch (error) {
    console.error('Error deleting service:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to delete service',
      error: error.message,
    });
  }
};

module.exports = {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
