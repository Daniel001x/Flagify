const mongoose = require('mongoose');
const User = require('../models/User');
const Organization = require('../models/Organization');
const { signToken } = require('../utils/token');

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v);

const authResponse = (user) => ({
  token: signToken({ id: user._id.toString(), role: user.role, org: user.organization.toString() }),
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    organization: user.organization,
  },
});

// Accepts an org slug or Mongo id (used by the signup screens)
const resolveOrganization = async (identifier) => {
  if (!identifier) return null;
  const query = [{ slug: String(identifier).toLowerCase().trim() }];
  if (mongoose.isValidObjectId(identifier)) query.push({ _id: identifier });
  return Organization.findOne({ $or: query });
};

// POST /api/auth/super-admin/login — static credentials from .env
exports.superAdminLogin = (req, res) => {
  const { email, password } = req.body || {};
  const valid =
    email &&
    password &&
    email.toLowerCase() === process.env.SUPER_ADMIN_EMAIL.toLowerCase() &&
    password === process.env.SUPER_ADMIN_PASSWORD;

  if (!valid) return res.status(401).json({ message: 'Invalid super admin credentials' });

  res.json({
    token: signToken({ role: 'super_admin' }),
    user: { role: 'super_admin', email: process.env.SUPER_ADMIN_EMAIL },
  });
};

// Shared signup/login factories for org_admin and end_user
const signup = (role) => async (req, res, next) => {
  try {
    const { name, email, password, organization } = req.body || {};

    if (!name || !name.trim()) return res.status(400).json({ message: 'Name is required' });
    if (!isEmail(email)) return res.status(400).json({ message: 'A valid email is required' });
    if (!password || password.length < 8)
      return res.status(400).json({ message: 'Password must be at least 8 characters' });

    const org = await resolveOrganization(organization);
    if (!org) return res.status(404).json({ message: 'Organization not found' });

    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ message: 'An account with this email already exists' });

    let user;
    try {
      user = await User.create({ name, email, password, role, organization: org._id });
    } catch (err) {
      if (err.code === 11000)
        return res.status(409).json({ message: 'An account with this email already exists' });
      throw err;
    }

    res.status(201).json(authResponse(user));
  } catch (err) {
    next(err);
  }
};

const login = (role) => async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' });

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || user.role !== role || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json(authResponse(user));
  } catch (err) {
    next(err);
  }
};

exports.adminSignup = signup('org_admin');
exports.userSignup = signup('end_user');
exports.adminLogin = login('org_admin');
exports.userLogin = login('end_user');

// GET /api/auth/me — used by frontends to restore a session on page load
exports.me = async (req, res, next) => {
  try {
    if (req.user.role === 'super_admin') {
      return res.json({ user: { role: 'super_admin', email: process.env.SUPER_ADMIN_EMAIL } });
    }
    const user = await User.findById(req.user.id).populate('organization', 'name slug');
    if (!user) return res.status(401).json({ message: 'User no longer exists' });
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organization: user.organization,
      },
    });
  } catch (err) {
    next(err);
  }
};