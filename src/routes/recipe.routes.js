const express = require('express');
const { listRecipes, getRecipe } = require('../controllers/recipe.controller');
const { recipeQuerySchema, recipeIdSchema } = require('../validators/recipe.validator');
const validateRequest = require('../middleware/validateRequest.middleware');
const { searchLimiter } = require('../middleware/rateLimit.middleware');

const router = express.Router();

router.get('/', searchLimiter, validateRequest(recipeQuerySchema, 'query'), listRecipes);
router.get('/:id', validateRequest(recipeIdSchema, 'params'), getRecipe);

module.exports = router;