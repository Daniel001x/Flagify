const FeatureFlag = require('../models/FeatureFlag');

// EVERY query is scoped to the caller's organization, taken from the JWT.
// The client never gets to choose the org — this is the tenant isolation boundary.
const orgScope = (req) => ({ organization: req.user.org });

// POST /api/flags — org admin only
exports.createFlag = async (req, res, next) => {
  try {
    const { key, description = '', enabled = false } = req.body || {};
    if (!key || !String(key).trim())
      return res.status(400).json({ message: 'Flag key is required' });

    let flag;
    try {
      flag = await FeatureFlag.create({
        key: key.trim(),
        description,
        enabled: !!enabled,
        organization: req.user.org,
        createdBy: req.user.id,
      });
    } catch (err) {
      if (err.code === 11000)
        return res.status(409).json({ message: `Flag "${key}" already exists in your organization` });
      if (err.name === 'ValidationError')
        return res.status(400).json({ message: err.message });
      throw err;
    }

    res.status(201).json({ flag });
  } catch (err) {
    next(err);
  }
};

// GET /api/flags — org admin only, own org's flags
exports.listFlags = async (req, res, next) => {
  try {
    const flags = await FeatureFlag.find(orgScope(req)).sort({ createdAt: -1 });
    res.json({ flags });
  } catch (err) {
    next(err);
  }
};

// PUT /api/flags/:id — org admin only
exports.updateFlag = async (req, res, next) => {
  try {
    const { enabled, description, key } = req.body || {};
    const update = {};
    if (typeof enabled === 'boolean') update.enabled = enabled;
    if (description !== undefined) update.description = description;
    if (key !== undefined) update.key = String(key).trim();

    let flag;
    try {
      flag = await FeatureFlag.findOneAndUpdate(
        { _id: req.params.id, ...orgScope(req) }, // org filter blocks cross-tenant edits
        update,
        { new: true, runValidators: true }
      );
    } catch (err) {
      if (err.code === 11000)
        return res.status(409).json({ message: `Flag "${key}" already exists in your organization` });
      throw err;
    }

    if (!flag) return res.status(404).json({ message: 'Flag not found' });
    res.json({ flag });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/flags/:id — org admin only
exports.deleteFlag = async (req, res, next) => {
  try {
    const flag = await FeatureFlag.findOneAndDelete({ _id: req.params.id, ...orgScope(req) });
    if (!flag) return res.status(404).json({ message: 'Flag not found' });
    res.json({ message: 'Flag deleted', flag });
  } catch (err) {
    next(err);
  }
};

// GET /api/flags/check?key=dark_mode — any authenticated org member
exports.checkFlag = async (req, res, next) => {
  try {
    const key = String(req.query.key || '').trim().toLowerCase();
    if (!key) return res.status(400).json({ message: 'Query parameter "key" is required' });

    const flag = await FeatureFlag.findOne({ key, ...orgScope(req) });
    if (!flag) return res.json({ key, exists: false, enabled: false });

    res.json({ key: flag.key, exists: true, enabled: flag.enabled, description: flag.description });
  } catch (err) {
    next(err);
  }
};