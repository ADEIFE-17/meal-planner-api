const { getRecipeById, searchRecipes } = require('../services/recipe.service');

const listRecipes = async (req, res, next) => {
  try {
    const { page, limit } = req.validated.query;
    const data = await searchRecipes(req.validated.query);

    res.status(200).json({
      success: true,
      data: {
        recipes: data.recipes,
        pagination: {
          page,
          limit,
          total: data.total,
          totalPages: Math.ceil(data.total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

const getRecipe = async (req, res, next) => {
  try {
    const recipe = await getRecipeById(req.validated.params.id);

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Recipe not found'
      });
    }

    res.status(200).json({ success: true, data: recipe });
  } catch (error) {
    next(error);
  }
};

module.exports = { listRecipes, getRecipe };