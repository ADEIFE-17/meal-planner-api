const express = require('express');
const {
  addFavorite,
  listFavorites,
  removeFavorite
} = require('../controllers/favorite.controller');
const { favoriteSchema, recipeIdSchema } = require('../validators/recipe.validator');
const validate = require('../middleware/validate.middleware');
const validateRequest = require('../middleware/validateRequest.middleware');
const authenticate = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate);

router.post('/', validate(favoriteSchema), addFavorite);
router.get('/', listFavorites);
router.delete('/:id', validateRequest(recipeIdSchema, 'params'), removeFavorite);

module.exports = router;