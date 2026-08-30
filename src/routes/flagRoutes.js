const router = require('express').Router();
const c = require('../controller/flagController');
const { protect, allow } = require('../middleware/auth');

// Available to every authenticated member of an organization
router.get('/check', protect, allow('org_admin', 'end_user'), c.checkFlag);

// CRUD is org-admin-only and always scoped to their organization
router.route('/')
  .get(protect, allow('org_admin'), c.listFlags)
  .post(protect, allow('org_admin'), c.createFlag);

router.route('/:id')
  .put(protect, allow('org_admin'), c.updateFlag)
  .delete(protect, allow('org_admin'), c.deleteFlag);

module.exports = router;