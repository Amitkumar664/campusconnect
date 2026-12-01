const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createNotification } = require('../utils/notify');

/**
 * Generate JWT signed token
 */
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'campusconnect_super_secure_jwt_secret_key_2026_production',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// @desc    Register new student
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { fullName, email, password, department, studentOrEmployeeId, phone, role, adminAllotedId, isAdminOrFaculty } = req.body;

    const isRegisteringAsAdmin = Boolean(isAdminOrFaculty || role === 'admin');

    if (!fullName || !email || !password || !department || !studentOrEmployeeId || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields (Name, Roll No / ID, Branch, Email, Phone, 4-digit PIN).'
      });
    }

    // Name validation: only alphabets and spaces
    if (!/^[A-Za-z\s]+$/.test(fullName.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Full Name must contain only alphabets (e.g. Amit Kumar).'
      });
    }

    // If Admin/Faculty sign up, validate 6-digit Admin Allotted ID
    if (isRegisteringAsAdmin) {
      if (!adminAllotedId || !/^\d{6}$/.test(String(adminAllotedId).trim())) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid 6-digit Admin Allotted ID (e.g. 202601) to sign up as Admin/Faculty.'
        });
      }
    } else {
      // Roll number validation: exactly 10 digits for student
      if (!/^\d{10}$/.test(String(studentOrEmployeeId).trim())) {
        return res.status(400).json({
          success: false,
          message: 'Roll No must be exactly 10 numeric digits (e.g. 2315000255).'
        });
      }
    }

    // Email validation: must end with @gmail.com
    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Email must be a valid Gmail address ending with @gmail.com.'
      });
    }

    // Phone validation: exactly 10 digits
    if (!/^\d{10}$/.test(String(phone).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Mobile Number must be exactly 10 numeric digits (e.g. 7505906002).'
      });
    }

    // Password validation: exactly 4-digit numeric PIN
    if (!/^\d{4}$/.test(String(password).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Password must be a 4-digit numeric PIN (e.g. 1234).'
      });
    }

    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    const existingId = await User.findOne({ studentOrEmployeeId: studentOrEmployeeId.toUpperCase() });
    if (existingId) {
      return res.status(400).json({
        success: false,
        message: 'An account with this Roll No / Student ID already exists.'
      });
    }

    // Create user with student or admin role
    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password: String(password).trim(),
      role: isRegisteringAsAdmin ? 'admin' : 'student',
      department: department.trim(),
      studentOrEmployeeId: String(studentOrEmployeeId).trim(),
      adminAllotedId: isRegisteringAsAdmin ? String(adminAllotedId).trim() : '',
      phone: String(phone).trim()
    });

    // Dispatch welcome notification
    await createNotification({
      recipientId: user._id,
      title: isRegisteringAsAdmin ? 'Welcome Admin!' : 'Welcome to CampusConnect!',
      message: isRegisteringAsAdmin
        ? 'Your Admin/Faculty account is active. Manage campus events, hackathons, and verify tickets.'
        : 'Your student account is active. Explore college hackathons, sports tournaments, and upcoming campus events.',
      type: 'system'
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        department: user.department,
        studentOrEmployeeId: user.studentOrEmployeeId,
        avatarUrl: user.avatarUrl,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error occurred during user registration.'
    });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password, isAdmin } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide Email/ID and Password.'
      });
    }

    const queryIdentifier = String(email).trim();
    // Allow login via email OR student/employee Roll No
    const user = await User.findOne({
      $or: [
        { email: queryIdentifier.toLowerCase() },
        { studentOrEmployeeId: queryIdentifier.toUpperCase() }
      ]
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated. Contact campus administration.'
      });
    }

    // If "Login as Admin/Faculty" is checked, verify admin role
    if (isAdmin && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'This account does not have Admin or Faculty privileges. Uncheck the box to log in as a Student.'
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Password incorrect.'
      });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        department: user.department,
        studentOrEmployeeId: user.studentOrEmployeeId,
        avatarUrl: user.avatarUrl,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error during login.'
    });
  }
};

// @desc    Get current logged in user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        department: user.department,
        studentOrEmployeeId: user.studentOrEmployeeId,
        avatarUrl: user.avatarUrl,
        phone: user.phone,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error retrieving user profile.'
    });
  }
};

// @desc    Update current user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { fullName, phone, avatarUrl, department } = req.body;

    if (user.role === 'admin') {
      if (fullName) user.fullName = fullName;
      if (phone !== undefined) user.phone = phone;
      if (department) user.department = department;
      if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;
    } else {
      // Students are only permitted to update their profile photo
      if (avatarUrl === undefined) {
        return res.status(403).json({
          success: false,
          message: 'Students can only update their profile photo. Contact an Administrator to change account details.'
        });
      }
      user.avatarUrl = avatarUrl;
    }

    const updatedUser = await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        _id: updatedUser._id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        role: updatedUser.role,
        department: updatedUser.department,
        studentOrEmployeeId: updatedUser.studentOrEmployeeId,
        avatarUrl: updatedUser.avatarUrl,
        phone: updatedUser.phone
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error updating profile.'
    });
  }
};

// @desc    Change user password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide both current and new passwords.' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password does not match.' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Server error changing password.' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  changePassword
};
