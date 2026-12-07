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
    const plan = await findMealPlanById(
        planId,
        userId
    );

    if (!plan) {
        throw createError('Meal plan not found', 404);
    }

    // Recipe existence must be verified before insertion.
    // Integration will be enabled when the recipe service
    // is available.

    throw createError(
        'Recipe service integration is not yet available',
        503
    );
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
