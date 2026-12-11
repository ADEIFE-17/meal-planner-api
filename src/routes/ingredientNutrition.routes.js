const express = require('express');
const { lookupIngredient } = require('../controllers/ingredientNutrition.controller');
const { ingredientQuerySchema } = require('../validators/nutrition.validator');
const validateRequest = require('../middleware/validateRequest.middleware');
const authenticate = require('../middleware/auth.middleware');
const { searchLimiter } = require('../middleware/rateLimit.middleware');

const router = express.Router();

router.get(
  '/ingredient',
  authenticate,
  searchLimiter,
  validateRequest(ingredientQuerySchema, 'query'),
  lookupIngredient
);

module.exports = router;