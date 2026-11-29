const express = require('express');
const { validate } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ROLES } = require('../constants/enums');
const ctrl = require('../controllers/postController');

const router = express.Router();

function optionalAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header) return next();

  return authenticate(req, res, next);
}

// Get community feed
router.get(
  '/',
  optionalAuth,
  ctrl.listValidators,
  validate,
  ctrl.list
);

// Admin: manage all posts
router.get(
  '/admin',
  authenticate,
  authorize(ROLES.ADMIN),
  ctrl.adminListValidators,
  validate,
  ctrl.adminList
);

// Admin: community statistics
router.get(
  '/admin/stats',
  authenticate,
  authorize(ROLES.ADMIN),
  ctrl.adminStats
);

// Admin: get post details
router.get(
  '/admin/:id',
  authenticate,
  authorize(ROLES.ADMIN),
  ctrl.idParam,
  validate,
  ctrl.adminGetById
);

// Get public post details
router.get(
  '/:id',
  optionalAuth,
  ctrl.idParam,
  validate,
  ctrl.getById
);

// Create post
router.post(
  '/',
  authenticate,
  authorize(ROLES.USER, ROLES.ADMIN, ROLES.EMPLOYEE),
  ctrl.createValidators,
  validate,
  ctrl.create
);

// Update post
router.patch(
  '/:id',
  authenticate,
  authorize(ROLES.USER, ROLES.ADMIN, ROLES.EMPLOYEE),
  ctrl.updateValidators,
  validate,
  ctrl.update
);

// Delete post
router.delete(
  '/:id',
  authenticate,
  authorize(ROLES.USER, ROLES.ADMIN, ROLES.EMPLOYEE),
  ctrl.idParam,
  validate,
  ctrl.remove
);

// Like post
router.post(
  '/:id/like',
  authenticate,
  authorize(ROLES.USER, ROLES.ADMIN, ROLES.EMPLOYEE),
  ctrl.idParam,
  validate,
  ctrl.like
);

// Unlike post
router.delete(
  '/:id/like',
  authenticate,
  authorize(ROLES.USER, ROLES.ADMIN, ROLES.EMPLOYEE),
  ctrl.idParam,
  validate,
  ctrl.unlike
);

// Admin: hide or publish post
router.patch(
  '/:id/status',
  authenticate,
  authorize(ROLES.ADMIN),
  ctrl.statusValidators,
  validate,
  ctrl.updateStatus
);

// Admin: pin or unpin post
router.patch(
  '/:id/pin',
  authenticate,
  authorize(ROLES.ADMIN),
  ctrl.pinValidators,
  validate,
  ctrl.togglePin
);

module.exports = router;