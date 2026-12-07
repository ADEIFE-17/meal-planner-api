const {
  createPlan,
  getPlans,
  getPlanById,
  updatePlan,
  deletePlan,
  addPlanItem,
  removePlanItem,
} = require("../services/mealPlan.service");

// Create a meal plan
const create = async (req, res, next) => {
  try {
    const plan = await createPlan(req.user.id, req.body);

    return res.status(201).json({
      success: true,
      message: "Meal plan created successfully",
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve all personal meal plans
const getAll = async (req, res, next) => {
  try {
    const plans = await getPlans(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Meal plans retrieved successfully",
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve a specific meal plan
const getById = async (req, res, next) => {
  try {
    const plan = await getPlanById(req.params.id, req.user.id);

    return res.status(200).json({
      success: true,
      message: "Meal plan retrieved successfully",
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

// Update a meal plan
const update = async (req, res, next) => {
  try {
    const plan = await updatePlan(req.params.id, req.user.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Meal plan updated successfully",
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

// Delete a meal plan
const remove = async (req, res, next) => {
  try {
    await deletePlan(req.params.id, req.user.id);

    return res.status(200).json({
      success: true,
      message: "Meal plan deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Remove a recipe from a meal plan
const removeItem = async (req, res, next) => {
  try {
    await removePlanItem(req.params.id, req.user.id, req.body.item_id);

    return res.status(200).json({
      success: true,
      message: "Recipe removed from meal plan successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Add a recipe to a meal plan
const addItem = async (req, res, next) => {
  try {
    const item = await addPlanItem(req.params.id, req.user.id, req.body);

    return res.status(201).json({
      success: true,
      message: "Recipe added to meal plan successfully",
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  create,
  getAll,
  getById,
  update,
  remove,
  addItem,
  removeItem,
};
