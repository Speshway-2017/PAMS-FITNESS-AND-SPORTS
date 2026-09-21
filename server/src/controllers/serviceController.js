const Service = require('../models/Service');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get all services
// @route   GET /api/services
// @access  Public / Admin
const getAllServices = async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });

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
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.status(200).json({ success: true, data: service });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving service', error: error.message });
  }
};

// @desc    Create new service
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

    const service = await Service.create({
      name: name.trim(),
      icon: icon || '🏋️',
      category: category || 'fitness',
      tagline: tagline || '',
      description: description || '',
      timings: timings || '06:00 AM - 10:00 PM',
      capacity: Number(capacity) || 30,
      dayPassPrice: Number(dayPassPrice) || 299,
      monthlyPrice: Number(monthlyPrice) || 2499,
      trainerName: trainerName || 'Assigned Instructor',
      status: status || 'active',
      features: Array.isArray(features) ? features : (typeof features === 'string' ? features.split(',').map(s => s.trim()).filter(Boolean) : []),
    });

    try {
      await ActivityLog.create({
        action: 'CREATE_SERVICE',
        category: 'Services',
        performedBy: req.user?.email || 'Super Admin',
        details: `Created new service: "${service.name}" (${service.category})`,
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
    let service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    if (req.body.features && typeof req.body.features === 'string') {
      req.body.features = req.body.features.split(',').map(s => s.trim()).filter(Boolean);
    }

    service = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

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
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    await Service.findByIdAndDelete(req.params.id);

    try {
      await ActivityLog.create({
        action: 'DELETE_SERVICE',
        category: 'Services',
        performedBy: req.user?.email || 'Super Admin',
        details: `Deleted service "${service.name}"`,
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
