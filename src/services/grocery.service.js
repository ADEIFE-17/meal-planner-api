const { findMealPlanById } = require("../models/mealPlan.model");

const { findItemsByPlanId } = require("../models/mealPlanItem.model");

const {
  findGroceryItemsByPlanId,
  updateGroceryItemStatus,
  upsertGroceryItems,
} = require("../models/grocery.model");

const { getRecipeById } = require("./recipe.service");
const { aggregateIngredients } = require("../utils/ingredient");

// Create an application error
const createError = (message, status) => {
  const error = new Error(message);
  error.status = status;

  return error;
};

// Generate and retrieve a grocery list
const getGroceryList = async (planId, userId) => {
  const plan = await findMealPlanById(planId, userId);

  if (!plan) {
    throw createError("Meal plan not found", 404);
  }

  const mealItems = await findItemsByPlanId(planId, userId);

  const recipeResults = await Promise.all(
    mealItems.map((item) => getRecipeById(item.recipe_id)),
  );

  const ingredients = recipeResults.flatMap((recipe) =>
    recipe && Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
  );

  const aggregatedItems = aggregateIngredients(ingredients);

  await upsertGroceryItems(planId, aggregatedItems);

  const items = await findGroceryItemsByPlanId(planId, userId);

  const boughtItems = items.filter((item) => item.is_bought).length;

  return {
    meal_plan_id: planId,
    total_items: items.length,
    bought_items: boughtItems,
    remaining_items: items.length - boughtItems,
    items,
  };
};

// Update grocery item purchase status
const updateItemStatus = async (itemId, userId, data) => {
  const item = await updateGroceryItemStatus(itemId, userId, data.is_bought);

  if (!item) {
    throw createError("Grocery item not found", 404);
  }

  return item;
};

module.exports = {
  getGroceryList,
  updateItemStatus,
};
