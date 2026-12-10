const { pool } = require('../config/db');
const { getRecipeById } = require('../services/recipe.service');

const addFavorite = async (req, res, next) => {
  try {
    const { recipeId } = req.body;

    const recipe = await getRecipeById(recipeId);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: 'Recipe not found'
      });
    }

    const { rows } = await pool.query(
      `INSERT INTO favorites (user_id, recipe_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, recipe_id) DO NOTHING
       RETURNING id, recipe_id, created_at`,
      [req.user.id, recipeId]
    );

    if (!rows[0]) {
      return res.status(409).json({
        success: false,
        message: 'Recipe is already in favorites'
      });
    }

    res.status(201).json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};

const listFavorites = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT f.id, f.recipe_id, f.created_at,
              rc.data->>'name' AS name,
              rc.data->>'image' AS image
       FROM favorites f
       LEFT JOIN recipe_cache rc ON rc.recipe_id = f.recipe_id
       WHERE f.user_id = $1
       ORDER BY f.created_at DESC`,
      [req.user.id]
    );

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

// :id is the RECIPE id, not the favorites row id
const removeFavorite = async (req, res, next) => {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM favorites WHERE user_id = $1 AND recipe_id = $2',
      [req.user.id, req.validated.params.id]
    );

    if (!rowCount) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Favorite removed'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { addFavorite, listFavorites, removeFavorite };