const { getRecipeById } = require("./recipe.service");
const {
  createMealPlan,
  findMealPlansByUserId,
  findMealPlanById,
  updateMealPlan,
  deleteMealPlan,
} = require("../models/mealPlan.model");

const {
  addMealPlanItem,
  findItemsByPlanId,
  deleteMealPlanItem,
} = require("../models/mealPlanItem.model");

// Create a reusable application error
const createError = (message, status) => {
  const error = new Error(message);
  error.status = status;

  return error;
};

// Create a weekly meal plan
const createPlan = async (userId, data) => {
  return await createMealPlan(userId, data.title, data.week_start_date);
};

// Retrieve all personal meal plans
const getPlans = async (userId) => {
  return await findMealPlansByUserId(userId);
};

// Retrieve a meal plan and its items
const getPlanById = async (planId, userId) => {
  const plan = await findMealPlanById(planId, userId);

  if (!plan) {
    throw createError("Meal plan not found", 404);
  }

  const items = await findItemsByPlanId(planId, userId);

  return {
    ...plan,
    items,
  };
};

// Update a meal plan
const updatePlan = async (planId, userId, data) => {
  const plan = await updateMealPlan(
    planId,
    userId,
    data.title,
    data.week_start_date,
  );

  if (!plan) {
    throw createError("Meal plan not found", 404);
  }

  return plan;
};

// Delete a meal plan
const deletePlan = async (planId, userId) => {
  const plan = await deleteMealPlan(planId, userId);

  if (!plan) {
    throw createError("Meal plan not found", 404);
  }

  return plan;
};

// Remove a recipe assignment from a meal plan
const removePlanItem = async (planId, userId, itemId) => {
  const item = await deleteMealPlanItem(itemId, planId, userId);

  if (!item) {
    throw createError("Meal plan item not found", 404);
  }

  return item;
};

// Add a recipe to a meal plan
const addPlanItem = async (planId, userId, data) => {
  const plan = await findMealPlanById(planId, userId);

  if (!plan) {
    throw createError("Meal plan not found", 404);
  }

  // Verify that the recipe exists before assigning it.
  const recipe = await getRecipeById(data.recipe_id);

  if (!recipe) {
    throw createError("Recipe not found", 404);
  }

  try {
    const item = await addMealPlanItem(
      planId,
      userId,
      data.recipe_id,
      data.day_of_week,
      data.meal_type,
      data.servings,
    );

    // Handle a plan that may have been deleted before insertion.
    if (!item) {
      throw createError("Meal plan not found", 404);
    }

    return item;
  } catch (error) {
    // The database unique constraint prevents duplicate assignments.
    if (error.code === "23505") {
      throw createError(
        "This recipe is already assigned to that meal slot",
        409,
      );
    }

    throw error;
  }
};

module.exports = {
  createPlan,
  getPlans,
  getPlanById,
  updatePlan,
  deletePlan,
  removePlanItem,
  addPlanItem,
};
