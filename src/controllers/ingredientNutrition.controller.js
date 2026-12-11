const { getIngredientNutrition } = require('../services/usda.service');

const lookupIngredient = async (req, res, next) => {
  try {
    const data = await getIngredientNutrition(req.validated.query.name);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'No nutrition data found for this ingredient'
      });
    }

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { lookupIngredient };