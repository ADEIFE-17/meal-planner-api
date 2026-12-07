const express = require('express');

const {
    register,
    login,
    getProfile
} = require('../controllers/auth.controller');

const {
    registerSchema,
    loginSchema
} = require('../validators/auth.validator');

const validate = require('../middleware/validate.middleware');
const authenticate = require('../middleware/auth.middleware');

const {
    authLimiter
} = require('../middleware/rateLimit.middleware');

const router = express.Router();

router.post(
    '/register',
    authLimiter,
    validate(registerSchema),
    register
);

router.post(
    '/login',
    authLimiter,
    validate(loginSchema),
    login
);

router.get(
    '/me',
    authenticate,
    getProfile
);

module.exports = router;