const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { User, ActivityLog } = require('../models');
const { sendPasswordResetOtpEmail } = require('../utils/emailService');

// Helper to escape special regex characters for safe matching
const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const maskEmail = (emailStr) => {
  const [local, domain] = String(emailStr || '').split('@');
  if (!local || !domain) return emailStr || '';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'*'.repeat(Math.max(2, local.length - visible.length))}@${domain}`;
};

const findUserByIdentifier = async (rawIdentifier, extraSelect = '') => {
  const clean = String(rawIdentifier || '').trim();
  if (!clean) return null;
  const lower = clean.toLowerCase();
  const safeRegex = escapeRegex(lower);
  const digitsOnly = lower.replace(/\D/g, '');

  const query = User.findOne({
    $or: [
      { email: lower },
      { email: clean },
      { email: { $regex: `^${safeRegex}$`, $options: 'i' } },
      { phone: lower },
      { phone: clean },
      ...(digitsOnly.length >= 7 ? [{ phone: { $regex: `${digitsOnly}$`, $options: 'i' } }] : []),
    ],
  });
  return extraSelect ? query.select(extraSelect) : query;
};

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

    // Common administrative and role identifier aliases
    const aliasConditions = [];
    if (searchIdentifier === 'admin' || searchIdentifier === 'sportsadmin') {
      aliasConditions.push({ email: 'sportsadmin@pams.in' }, { email: 'admin@titangym.com' }, { email: 'gymadmin@titangym.com' });
    } else if (searchIdentifier === 'receptionist' || searchIdentifier === 'reception') {
      aliasConditions.push(
        { email: 'preethi@gmail.com' },
        { email: 'receptionist@titangym.com' },
        { email: 'abhissid4@gmail.com' },
        { email: 'priya.nair@pams.in' },
        { email: 'meghanamallela@gmail.com' },
        { role: 'RECEPTIONIST' },
        { role: 'receptionist' }
      );
    } else if (searchIdentifier === 'gymtrainer' || searchIdentifier === 'gym_trainer' || searchIdentifier === 'gym-trainer' || searchIdentifier === 'gym trainer') {
      aliasConditions.push({ email: 'gymtrainer@titangym.com' });
    } else if (searchIdentifier === 'sportstrainer' || searchIdentifier === 'sports_trainer' || searchIdentifier === 'sports-trainer' || searchIdentifier === 'sports trainer') {
      aliasConditions.push({ email: 'sportstrainer@pams.in' });
    } else if (searchIdentifier === 'trainer' || searchIdentifier === 'coach') {
      aliasConditions.push({ email: 'trainer@titangym.com' });
    } else if (searchIdentifier === 'superadmin' || searchIdentifier === 'super') {
      aliasConditions.push({ email: 'abhigangamolla@gmail.com' });
    }

    // Find user by email, phone, name, or role alias - explicitly select password for verification
    const user = await User.findOne({
      $or: [
        { email: searchIdentifier },
        { email: rawIdentifier },
        { email: { $regex: `^${safeRegex}$`, $options: 'i' } },
        { phone: searchIdentifier },
        { phone: rawIdentifier },
        { name: { $regex: `^${safeRegex}$`, $options: 'i' } },
        ...aliasConditions,
        ...(digitsOnly.length >= 7 ? [{ phone: { $regex: digitsOnly, $options: 'i' } }] : []),
      ],
    }).select('+password');

    // Generic error to prevent account enumeration
    if (!user) {
      console.warn(`[AUTH 401] Login failed: User not found for identifier "${rawIdentifier}"`);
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
      console.warn(`[AUTH 401] Login failed: Password mismatch for user "${user.email}"`);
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
      }).catch(() => { });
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

// @desc    Change or Set user password (persisted in MongoDB Atlas with bcrypt)
// @route   POST / PUT / PATCH /api/auth/change-password
// @access  Public / Authenticated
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

    const cleanNewPassword = String(targetPassword).trim();

    // 1. Identify user from token or body/query payload
    const userId = req.user?._id || req.user?.id || req.body?.userId || req.body?.id;
    let user = null;

    // Security check: If authenticated, non-superadmins can only change their own password
    if (req.user && userId && String(req.user._id || req.user.id) !== String(userId) && normalizeRole(req.user.role) !== ROLES.SUPER_ADMIN) {
      return res.status(403).json({
        success: false,
        status: 'error',
        message: 'Forbidden: You can only change your own password.',
      });
    }

    if (req.body.confirmPassword && String(req.body.confirmPassword).trim() !== cleanNewPassword) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'New password and confirm password do not match.',
      });
    }

    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      user = await User.findById(userId).select('+password');
    }

    const targetEmail = req.user?.email || req.body?.email || req.body?.emailOrPhone || req.query?.email;
    if (!user && targetEmail) {
      const cleanEmail = String(targetEmail).toLowerCase().trim();
      const safeRegex = escapeRegex(cleanEmail);
      user = await User.findOne({
        $or: [
          { email: cleanEmail },
          { email: { $regex: `^${safeRegex}$`, $options: 'i' } },
          { phone: cleanEmail },
        ],
      }).select('+password');
    }

    // 2. If user document does not exist in DB yet, create it so they are saved in MongoDB
    if (!user) {
      if (targetEmail) {
        const cleanEmail = String(targetEmail).toLowerCase().trim();
        const detectedRole = req.body.role || (
          cleanEmail.includes('superadmin') || cleanEmail.includes('super') ? 'superadmin' :
            cleanEmail.includes('admin') ? 'admin' :
              cleanEmail.includes('receptionist') ? 'receptionist' :
                cleanEmail.includes('trainer') || cleanEmail.includes('coach') ? 'trainer' :
                  'customer'
        );
        const rawName = req.body.name || cleanEmail.split('@')[0].replace(/[._-]/g, ' ');
        const formattedName = rawName.replace(/\b\w/g, (c) => c.toUpperCase());

        user = new User({
          name: formattedName,
          email: cleanEmail,
          phone: req.body.phone || '',
          role: detectedRole,
          password: cleanNewPassword, // pre-save will bcrypt hash
          status: 'active',
          assignedService: detectedRole === 'admin' && cleanEmail.includes('sports') ? 'sports' : 'gym',
          adminDomain: detectedRole === 'admin' && cleanEmail.includes('sports') ? 'sports' : 'all',
          membershipStatus: detectedRole === 'customer' ? 'Active' : 'vip',
          currentPlan: detectedRole === 'customer' ? 'Standard Member' : 'All-Access Staff Pass',
        });

        await user.save();
        console.log(`✨ Created new user in MongoDB with password: ${user.email} (${user.role})`);

        const token = generateToken(user);
        const formattedUser = formatUserPayload(user);

        return res.status(200).json({
          success: true,
          status: 'success',
          message: 'Password successfully set and user saved in MongoDB database!',
          token,
          user: formattedUser,
          data: {
            user: formattedUser,
            token,
          },
        });
      } else {
        return res.status(400).json({
          success: false,
          status: 'error',
          message: 'Please provide user email to set password.',
        });
      }
    }

    // 3. If current password provided, verify it
    if (currentPassword && String(currentPassword).trim().length > 0) {
      if (user.password) {
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
          return res.status(400).json({
            success: false,
            status: 'error',
            message: 'Current password is incorrect. Please verify and try again.',
          });
        }
      }
    }

    // 4. Update and save password in MongoDB (pre-save hook hashes with bcryptjs)
    user.password = cleanNewPassword;
    await user.save();

    console.log(`🔐 Password successfully updated and saved in MongoDB for user: ${user.email}`);

    const token = generateToken(user);
    const formattedUser = formatUserPayload(user);

    return res.status(200).json({
      success: true,
      status: 'success',
      message: 'Password successfully updated and saved in database!',
      token,
      user: formattedUser,
      data: {
        user: formattedUser,
        token,
      },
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
      }).catch(() => { });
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

// @desc    Request 6-digit password reset verification code via SMTP
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    const rawIdentifier = (req.body.emailOrPhone || req.body.email || '').trim();
    if (!rawIdentifier) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Please enter your registered email or phone number.',
      });
    }

    const user = await findUserByIdentifier(rawIdentifier, '+resetPasswordOtpHash +resetPasswordExpires');
    if (!user || !user.email) {
      return res.status(404).json({
        success: false,
        status: 'error',
        message: 'No registered PAMS account found for that email or phone.',
      });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

    user.resetPasswordOtpHash = otpHash;
    user.resetPasswordExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save({ validateModifiedOnly: true });

    const emailRes = await sendPasswordResetOtpEmail({
      to: user.email,
      name: user.name,
      otp,
      domain: req.body.domain || user.adminDomain || user.assignedService || 'fitness',
    });

    if (!emailRes.success) {
      user.resetPasswordOtpHash = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateModifiedOnly: true }).catch(() => {});
      return res.status(502).json({
        success: false,
        status: 'error',
        message: `Failed to send verification email via SMTP (${emailRes.error || 'mail server error'}).`,
      });
    }

    return res.status(200).json({
      success: true,
      status: 'success',
      message: `Verification code sent to ${maskEmail(user.email)}.`,
      maskedEmail: maskEmail(user.email),
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({
      success: false,
      status: 'error',
      message: error.message || 'Could not process forgot password request.',
    });
  }
};

// @desc    Verify SMTP OTP code and set new password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  try {
    const rawIdentifier = (req.body.emailOrPhone || req.body.email || '').trim();
    const cleanOtp = String(req.body.otp || '').trim();
    const cleanNewPassword = String(req.body.newPassword || '').trim();

    if (!rawIdentifier) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Email or phone number is required.',
      });
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Please enter the 6-digit verification code sent to your email.',
      });
    }
    if (cleanNewPassword.length < 6) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'New password must be at least 6 characters long.',
      });
    }

    const user = await findUserByIdentifier(rawIdentifier, '+password +resetPasswordOtpHash +resetPasswordExpires');
    if (!user || !user.resetPasswordOtpHash || !user.resetPasswordExpires) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'No active password reset request found. Please request a new verification code.',
      });
    }

    if (user.resetPasswordExpires.getTime() < Date.now()) {
      user.resetPasswordOtpHash = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateModifiedOnly: true }).catch(() => {});
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Verification code has expired. Please request a new code.',
      });
    }

    const candidateHash = crypto.createHash('sha256').update(cleanOtp).digest();
    const storedHash = Buffer.from(user.resetPasswordOtpHash, 'hex');
    const otpValid = storedHash.length === candidateHash.length && crypto.timingSafeEqual(storedHash, candidateHash);

    if (!otpValid) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Invalid verification code. Please check your email and try again.',
      });
    }

    user.password = cleanNewPassword;
    user.resetPasswordOtpHash = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    await ActivityLog.create({
      userId: user._id,
      action: 'PASSWORD_RESET',
      description: `Password reset via SMTP OTP for ${user.email}.`,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    }).catch(() => {});

    return res.status(200).json({
      success: true,
      status: 'success',
      message: 'Password updated! You can now sign in with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({
      success: false,
      status: 'error',
      message: error.message || 'Failed to reset password.',
    });
  }
};

// @desc    Permanently delete current authenticated user account
// @route   DELETE /api/auth/me | /api/auth/delete-account
// @access  Private
const deleteAccount = async (req, res) => {
  try {
    const targetId = req.user?._id || req.user?.id;
    if (!targetId) {
      return res.status(401).json({
        success: false,
        status: 'error',
        message: 'Authentication required.',
      });
    }

    const user = await User.findById(targetId);
    if (!user) {
      return res.status(404).json({
        success: false,
        status: 'error',
        message: 'User account not found.',
      });
    }

    if (normalizeRole(user.role) === ROLES.SUPER_ADMIN) {
      return res.status(403).json({
        success: false,
        status: 'error',
        message: 'Super Admin accounts cannot be deleted here.',
      });
    }

    const deletedEmail = user.email;
    await User.findByIdAndDelete(user._id);

    await ActivityLog.create({
      userId: user._id,
      action: 'ACCOUNT_DELETED',
      description: `Member account permanently deleted (${deletedEmail}).`,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    }).catch(() => {});

    return res.status(200).json({
      success: true,
      status: 'success',
      message: 'Account deleted permanently.',
    });
  } catch (error) {
    console.error('Delete account error:', error);
    return res.status(500).json({
      success: false,
      status: 'error',
      message: error.message || 'Failed to delete account.',
    });
  }
};

module.exports = {
  login,
  signup,
  getMe,
  changePassword,
  forgotPassword,
  resetPassword,
  logout,
  deleteAccount,
};
