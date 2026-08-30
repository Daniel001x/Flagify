const mongoose = require('mongoose');

const KEY_PATTERN = /^[a-z0-9][a-z0-9._-]*$/;

const featureFlagSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: [true, 'Flag key is required'],
      trim: true,
      lowercase: true,
      match: [KEY_PATTERN, 'Flag key may only contain lowercase letters, numbers, dots, underscores and hyphens'],
    },
    description: { type: String, trim: true, default: '' },
    enabled: { type: Boolean, default: false },
    organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Unique per organization — different orgs may reuse the same key
featureFlagSchema.index({ organization: 1, key: 1 }, { unique: true });

module.exports = mongoose.model('FeatureFlag', featureFlagSchema);