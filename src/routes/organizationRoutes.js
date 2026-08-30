const router = require('express').Router();
const c = require('../controller/organizationController');
const { protect, allow } = require('../middleware/auth');

router.get('/public', c.listOrganizationsPublic); // for signup dropdowns

router.get('/', protect, allow('super_admin'), c.listOrganizations);
router.post('/', protect, allow('super_admin'), c.createOrganization);

module.exports = router;