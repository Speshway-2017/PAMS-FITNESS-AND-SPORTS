const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { User, ActivityLog } = require('../models');

// Helper to escape special regex characters for safe matching
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Generate JWT Token helper
const generateToken = (userOrId) => {
  const id = typeof userOrId === 'object' && userOrId ? (userOrId._id || userOrId.id) : userOrId;
  const email = typeof userOrId === 'object' && userOrId ? userOrId.email : undefined;
  const role = typeof userOrId === 'object' && userOrId ? userOrId.role : undefined;
  const name = typeof userOrId === 'object' && userOrId ? userOrId.name : undefined;

  return jwt.sign(
    {
      id: id ? id.toString() : id,
      email,
      role: role || 'customer',
      name,
    },
    process.env.JWT_SECRET || 'pams_fitness_super_admin_secret_key_2026_jwt_token_secure',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

// Formats user object for frontend consumption
const formatUserPayload = (user) => {
  return {
    _id: user._id,
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role || 'customer',
    avatar: user.avatar || '',
    membershipPlan: user.membershipPlan || 'No Active Plan',
    currentPlan: user.currentPlan || user.membershipPlan || 'Free Explorer',
    membershipStatus: user.membershipStatus || 'none',
    membershipStartDate: user.membershipStartDate || '',
    membershipExpiry: user.membershipExpiry || '',
    amountPaid: user.amountPaid || 0,
    paymentMethod: user.paymentMethod || '',
    assignedTrainer: user.assignedTrainer ? String(user.assignedTrainer) : null,
    assignedTrainerName: user.assignedTrainerName || '',
    shift: user.shift || '06:00 AM - 02:00 PM',
    specialization: user.specialization || 'Master Coach & Conditioning',
    assignedRoom: user.assignedRoom || 'Main Strength & Conditioning Arena',
    workingDays: user.workingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    dob: user.dob || '',
    gender: user.gender || '',
    height: user.height || '',
    weight: user.weight || '',
    bodyFat: user.bodyFat || '',
    bloodGroup: user.bloodGroup || '',
    status: user.status || 'active',
    assignedService: user.assignedService || (user.adminDomain === 'sports' ? 'sports' : 'fitness'),
    adminDomain: user.adminDomain || (user.assignedService === 'sports' ? 'sports' : 'fitness'),
    activities: user.activities || [],
    department: user.department || user.assignedService || (user.adminDomain === 'sports' ? 'sports' : 'fitness'),
    workoutPlan: user.workoutPlan,
    dietPlan: user.dietPlan,
    trainerNotes: user.trainerNotes || [],
    chatMessages: user.chatMessages || [],
    progress: user.progress,
  };
};

// @desc    Auth User, Staff & Super Admin Login
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, emailOrPhone, password } = req.body;
    const rawIdentifier = (email || emailOrPhone || '').trim();
    const searchIdentifier = rawIdentifier.toLowerCase();
    const cleanPassword = (password || '').trim();

    if (!rawIdentifier || !cleanPassword) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Please provide email/phone and password.',
      });
    }

    const safeRegex = escapeRegex(searchIdentifier);
    const digitsOnly = searchIdentifier.replace(/\D/g, '');

    // Find user by email or phone - explicitly select password for verification
    const user = await User.findOne({
      $or: [
        { email: searchIdentifier },
        { email: rawIdentifier },
        { email: { $regex: `^${safeRegex}$`, $options: 'i' } },
        { phone: searchIdentifier },
        { phone: rawIdentifier },
        ...(digitsOnly.length >= 7 ? [{ phone: { $regex: digitsOnly, $options: 'i' } }] : []),
      ],
    }).select('+password');

    // Generic error to prevent account enumeration
    if (!user) {
      return res.status(401).json({
        success: false,
        status: 'error',
        message: 'Invalid email/phone or password.',
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        status: 'error',
        message: 'This account has been suspended by the Super Admin.',
      });
    }

    const isMatch = await user.matchPassword(cleanPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        status: 'error',
        message: 'Invalid email/phone or password.',
      });
    }

    // Atomic non-blocking update for last login
    User.updateOne({ _id: user._id }, { $set: { lastLogin: new Date() } }).catch((err) => {
      console.warn('Last login update notice:', err.message);
    });

    // Log super admin login in background
    if (user.role === 'superadmin' || user.role === 'SUPER_ADMIN') {
      ActivityLog.create({
        action: 'Super Admin Login',
        category: 'auth',
        performedBy: `${user.name} (${user.email})`,
        details: 'Super Admin logged into the management portal.',
        ipAddress: req.ip || '127.0.0.1',
      }).catch(() => {});
    }

    const token = generateToken(user);
    const formattedUser = formatUserPayload(user);

    return res.status(200).json({
      success: true,
      status: 'success',
      message: 'Login successful',
      token,
      user: formattedUser,
      data: {
        user: formattedUser,
        token,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      status: 'error',
      message: error.message || 'Server error during authentication.',
    });
  }
};

// @desc    Register new user
// @route   POST /api/auth/signup, /api/auth/register
// @access  Public
const signup = async (req, res) => {
  try {
    const { name, email, phone, password, assignedService, adminDomain, activities, category, domain } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Please provide full name, email, and password.',
      });
    }

    if (String(password).trim().length < 8) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Password must be at least 8 characters long.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'An account with this email already exists.',
      });
    }

    const isSports =
      (assignedService || '').toLowerCase() === 'sports' ||
      (adminDomain || '').toLowerCase() === 'sports' ||
      (domain || '').toLowerCase() === 'sports' ||
      (category || '').toLowerCase() === 'sports' ||
      (Array.isArray(activities) && activities.some((a) => String(a).toLowerCase().includes('sport')));

    // Security: Normal user registration strictly defaults to CUSTOMER.
    // Elevated roles (SUPER_ADMIN, ADMIN, RECEPTIONIST, TRAINER) cannot be claimed via public register.
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: (phone || '').trim(),
      password: password.trim(),
      role: 'CUSTOMER',
      assignedService: isSports ? 'sports' : (assignedService || 'gym'),
      adminDomain: isSports ? 'sports' : (adminDomain || 'fitness'),
      membershipStatus: isSports ? 'Active' : 'none',
      currentPlan: isSports ? 'Sports Arena Explorer Pass' : 'Free Explorer',
      membershipPlan: isSports ? 'Sports Arena Explorer Pass' : 'No Active Plan',
      status: 'active',
      activities: isSports ? (activities && activities.length > 0 ? activities : ['BADMINTON', 'SPORTS']) : (activities || ['GYM']),
    });

    const token = generateToken(user._id);
    const formattedUser = formatUserPayload(user);

    return res.status(201).json({
      success: true,
      status: 'success',
      message: 'Registration successful',
      token,
      user: formattedUser,
      data: {
        user: formattedUser,
        token,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({
      success: false,
      status: 'error',
      message: error.message || 'Server error during user registration.',
    });
  }
};

// @desc    Get current authenticated user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id || req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        status: 'error',
        message: 'User profile not found.',
      });
    }

    const formattedUser = formatUserPayload(user);

    return res.status(200).json({
      success: true,
      status: 'success',
      user: formattedUser,
      data: {
        user: formattedUser,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Change user password
// @route   POST /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const targetPassword = req.body.newPassword || req.body.password;
    const { currentPassword } = req.body;

    if (!targetPassword || String(targetPassword).trim().length < 6) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'New password must be at least 6 characters long.',
      });
    }

    const userId = req.user?._id || req.user?.id;
    let user = null;
    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      user = await User.findById(userId).select('+password');
    }
    if (!user && req.user?.email) {
      user = await User.findOne({ email: req.user.email.toLowerCase().trim() }).select('+password');
    }
    if (!user) {
      return res.status(404).json({
        success: false,
        status: 'error',
        message: 'User profile not found.',
      });
    }

    // Verify current password only if provided
    if (currentPassword && String(currentPassword).trim().length > 0) {
      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          status: 'error',
          message: 'Current password is incorrect. Please verify and try again.',
        });
      }
    }

    user.password = String(targetPassword).trim();
    await user.save();

    console.log(`🔐 Password successfully updated for user: ${user.email}`);

    return res.status(200).json({
      success: true,
      status: 'success',
      message: 'Password updated successfully!',
    });
  } catch (error) {
    console.error('Change password error:', error);
    return res.status(500).json({
      success: false,
      status: 'error',
      message: error.message || 'Failed to update password',
    });
  }
};

// @desc    Logout user / record session destruction
// @route   POST /api/auth/logout
// @access  Public / Private
const logout = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (userId) {
      await ActivityLog.create({
        userId,
        action: 'LOGOUT',
        description: `User ${req.user.email || userId} logged out.`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      }).catch(() => {});
    }
    return res.status(200).json({
      success: true,
      status: 'success',
      message: 'Logged out successfully.',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      status: 'error',
      message: error.message || 'Error processing logout.',
    });
  }
};

module.exports = {
  login,
  signup,
  getMe,
  changePassword,
  logout,
};
