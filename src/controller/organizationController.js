const Organization = require('../models/Organization');
const User = require('../models/User');
const FeatureFlag = require('../models/FeatureFlag');

// POST /api/organizations — super admin only
exports.createOrganization = async (req, res, next) => {
  try {
    const { name, slug } = req.body || {};
    if (!name || !name.trim())
      return res.status(400).json({ message: 'Organization name is required' });

    const doc = { name: name.trim() };
    if (slug) doc.slug = slug;

    let org;
    try {
      org = await Organization.create(doc);
    } catch (err) {
      if (err.code === 11000)
        return res.status(409).json({ message: 'An organization with this slug already exists' });
      throw err;
    }

    res.status(201).json({ organization: org });
  } catch (err) {
    next(err);
  }
};

// GET /api/organizations — super admin only, with member/flag counts
exports.listOrganizations = async (req, res, next) => {
  try {
    const orgs = await Organization.find().sort({ createdAt: -1 }).lean();

    // N+1 count queries are fine at this scale; swap for an $lookup
    // aggregation if the org count ever grows large
    const organizations = await Promise.all(
      orgs.map(async (org) => ({
        ...org,
        userCount: await User.countDocuments({ organization: org._id }),
        flagCount: await FeatureFlag.countDocuments({ organization: org._id }),
      }))
    );

    res.json({ organizations });
  } catch (err) {
    next(err);
  }
};

// GET /api/organizations/public — minimal list so signup screens
// can offer an organization dropdown (name + slug only)
exports.listOrganizationsPublic = async (req, res, next) => {
  try {
    const organizations = await Organization.find().select('name slug').sort({ name: 1 }).lean();
    res.json({ organizations });
  } catch (err) {
    next(err);
  }
};