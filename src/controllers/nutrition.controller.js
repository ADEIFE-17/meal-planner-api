const { getPlanNutrition } = require('../services/nutrition.service');

const getNutrition = async (req, res, next) => {
  try {
    const data = await getPlanNutrition(
      req.validated.params.id,
      req.user.id
    );

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Meal plan not found'
      });
    }

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { getNutrition };