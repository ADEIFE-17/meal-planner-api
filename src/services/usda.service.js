const { pool } = require('../config/db');

const SEARCH_URL = 'https://api.nal.usda.gov/fdc/v1/foods/search';
const CACHE_DAYS = 30;

const apiError = (message, status) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

// Find one nutrient value (per 100 g) by its USDA nutrient id
const pick = (nutrients, ids) => {
  const found = nutrients.find((n) => ids.includes(n.nutrientId));
  return found ? found.value : null;
};

const getIngredientNutrition = async (name) => {
  const key = name.trim().toLowerCase();

  const cached = await pool.query(
    `SELECT data FROM nutrition_cache
     WHERE query = $1
     AND cached_at > NOW() - make_interval(days => $2)`,
    [key, CACHE_DAYS]
  );
  if (cached.rows[0]) return cached.rows[0].data;

  if (!process.env.USDA_API_KEY) {
    throw apiError('Nutrition provider is not configured', 500);
  }

  const params = new URLSearchParams({
    api_key: process.env.USDA_API_KEY,
    query: key,
    dataType: 'Foundation,SR Legacy',
    pageSize: '25'
  });

  let res;
  try {
    res = await fetch(`${SEARCH_URL}?${params}`, {
      signal: AbortSignal.timeout(10000)
    });
  } catch (error) {
    throw apiError('Nutrition provider is unavailable', 502);
  }
  if (!res.ok) throw apiError('Nutrition provider is unavailable', 502);

  const body = await res.json();
  const foods = body.foods || [];
  const food =
    foods.find((f) => /\braw\b/i.test(f.description)) ||
    foods.find((f) => f.description.toLowerCase().startsWith(key)) ||
    foods[0];

  // Not found is cached too, so we don't repeat useless calls
  let data = null;
  if (food) {
    const n = food.foodNutrients || [];
    data = {
      matchedFood: food.description,
      per: '100 g',
      source: 'USDA FoodData Central',
      protein: pick(n, [1003]),
      fat: pick(n, [1004]),
      carbs: pick(n, [1005])
    };
  }

  await pool.query(
    `INSERT INTO nutrition_cache (query, data)
     VALUES ($1, $2)
     ON CONFLICT (query)
     DO UPDATE SET data = EXCLUDED.data, cached_at = NOW()`,
    [key, data]
  );

  return data;
};

module.exports = { getIngredientNutrition };