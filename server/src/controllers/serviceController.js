const Service = require('../models/Service');
const FitnessService = require('../models/FitnessService');
const SportsService = require('../models/SportsService');
const ActivityLog = require('../models/ActivityLog');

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
        { name: { $regex: search, $options: 'i' } },
        { tagline: { $regex: search, $options: 'i' } },
      ];
    }

    let services = [];

    if (category === 'sports') {
      const [sportsFromModel, generalSports] = await Promise.all([
        SportsService.find(query).sort({ createdAt: -1 }),
        Service.find({ ...query, category: { $in: ['sports', 'badminton', 'cricket', 'football', 'swimming', 'basketball', 'tennis'] } }).sort({ createdAt: -1 }),
      ]);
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
      const [fitnessFromModel, generalFitness] = await Promise.all([
        FitnessService.find(query).sort({ createdAt: -1 }),
        Service.find({ ...query, category: { $in: ['fitness', 'gym', 'yoga', 'dance', 'wellness'] } }).sort({ createdAt: -1 }),
      ]);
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

    const payload = {
      name: name.trim(),
      icon: icon || (category === 'sports' ? 'badminton' : 'dumbbell'),
      category: category || 'fitness',
      tagline: tagline || '',
      description: description || '',
      timings: timings || '06:00 AM - 10:00 PM',
      capacity: Number(capacity) || 40,
      dayPassPrice: Number(dayPassPrice) || 299,
      monthlyPrice: Number(monthlyPrice) || 2499,
      trainerName: trainerName || 'Assigned Instructor',
      status: status || 'active',
      features: Array.isArray(features) ? features : (typeof features === 'string' ? features.split(',').map(s => s.trim()).filter(Boolean) : []),
    };

    let service;
    if (category === 'sports') {
      service = await SportsService.create(payload);
      try { await Service.create(payload); } catch (e) {}
    } else {
      service = await FitnessService.create(payload);
      try { await Service.create(payload); } catch (e) {}
    }

    try {
      await ActivityLog.create({
        action: 'CREATE_SERVICE',
        category: category === 'sports' ? 'Sports Services' : 'Fitness Services',
        performedBy: req.user?.email || 'Super Admin',
        details: `Created new service: "${service.name}" in ${category === 'sports' ? 'sports_services' : 'fitness_services'} table`,
      });
    } catch (e) {}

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

    let service = await SportsService.findByIdAndUpdate(req.params.id, req.body, { new: true }) ||
                  await FitnessService.findByIdAndUpdate(req.params.id, req.body, { new: true }) ||
                  await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });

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
// @access  Super Admin
const deleteService = async (req, res) => {
  try {
    const deleted = await SportsService.findByIdAndDelete(req.params.id) ||
                    await FitnessService.findByIdAndDelete(req.params.id) ||
                    await Service.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    try {
      await ActivityLog.create({
        action: 'DELETE_SERVICE',
        category: 'Services',
        performedBy: req.user?.email || 'Super Admin',
        details: `Deleted service "${deleted.name}"`,
      });
    } catch (e) {}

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
