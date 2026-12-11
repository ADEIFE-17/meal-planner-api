const express = require('express');
const { getNutrition } = require('../controllers/nutrition.controller');
const { recipeIdSchema } = require('../validators/recipe.validator');
const validateRequest = require('../middleware/validateRequest.middleware');
const authenticate = require('../middleware/auth.middleware');

const router = express.Router();

router.get(
  '/:id/nutrition',
  authenticate,
  validateRequest(recipeIdSchema, 'params'),
  getNutrition
);

module.exports = router;