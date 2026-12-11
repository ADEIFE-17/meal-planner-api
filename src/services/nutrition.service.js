const { pool } = require('../config/db');
const { getRecipeById } = require('./recipe.service');

const DAY_ORDER = [
  'monday', 'tuesday', 'wednesday', 'thursday',
  'friday', 'saturday', 'sunday'
];
const MEAL_ORDER = ['breakfast', 'lunch', 'dinner'];

// Adds up calories, skipping items that have no calorie data
const sumCalories = (items) =>
  items.reduce((total, item) => total + (item.calories ?? 0), 0);

const getPlanNutrition = async (planId, userId) => {
  // Ownership check: only the plan's owner can see it
  const planResult = await pool.query(
    `SELECT id, title, week_start_date
     FROM meal_plans
     WHERE id = $1 AND user_id = $2`,
    [planId, userId]
  );

  const plan = planResult.rows[0];
  if (!plan) return null;

  const itemsResult = await pool.query(
    `SELECT id, recipe_id, day_of_week, meal_type, servings
     FROM meal_plan_items
     WHERE meal_plan_id = $1`,
    [planId]
  );

  // Fetch each different recipe only once
  const recipeIds = [...new Set(itemsResult.rows.map((r) => r.recipe_id))];
  const recipes = new Map();
  for (const id of recipeIds) {
    recipes.set(id, await getRecipeById(id));
  }

  const items = itemsResult.rows.map((row) => {
    const recipe = recipes.get(row.recipe_id);
    const perServing = recipe?.caloriesPerServing;
    const hasCalories = typeof perServing === 'number';

    return {
      itemId: row.id,
      recipeId: row.recipe_id,
      recipeName: recipe ? recipe.name : null,
      day: row.day_of_week,
      mealType: row.meal_type,
      servings: row.servings,
      caloriesPerServing: hasCalories ? perServing : null,
      calories: hasCalories ? perServing * row.servings : null
    };
  });

  const days = DAY_ORDER
    .filter((day) => items.some((i) => i.day === day))
    .map((day) => {
      const dayItems = items.filter((i) => i.day === day);
      const meals = {};

      MEAL_ORDER.forEach((mealType) => {
        const mealItems = dayItems.filter((i) => i.mealType === mealType);
        if (mealItems.length) {
          meals[mealType] = { calories: sumCalories(mealItems) };
        }
      });

      return { day, calories: sumCalories(dayItems), meals };
    });

  const missing = items.filter((i) => i.calories === null).length;

  return {
    plan: {
      id: plan.id,
      title: plan.title,
      weekStartDate: plan.week_start_date
    },
    items,
    days,
    week: {
      calories: sumCalories(items),
      itemsCounted: items.length - missing,
      itemsMissingCalories: missing
    },
    note: 'Calories come from DummyJSON. Protein, carbs and fat totals are not calculated because recipe ingredients have no quantities. Use /api/v1/nutrition/ingredient for per-100 g reference values.'
  };
};

module.exports = { getPlanNutrition };