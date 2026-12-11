const { pool } = require('../config/db');

const BASE_URL = 'https://dummyjson.com/recipes';
const CACHE_HOURS = 24;

const providerError = () => {
  const err = new Error('Recipe provider is unavailable');
  err.status = 502;
  return err;
};

const fetchJson = async (url) => {
  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  } catch (error) {
    throw providerError();
  }

  if (res.status === 404) return null;
  if (!res.ok) throw providerError();

  return res.json();
};

// Returns the recipe object, or null if not found
const getRecipeById = async (id) => {
  const { rows } = await pool.query(
    `SELECT data FROM recipe_cache
     WHERE recipe_id = $1
     AND cached_at > NOW() - make_interval(hours => $2)`,
    [id, CACHE_HOURS]
  );

  if (rows[0]) return rows[0].data;

  const data = await fetchJson(`${BASE_URL}/${id}`);
  if (!data) return null;

  await pool.query(
    `INSERT INTO recipe_cache (recipe_id, data)
     VALUES ($1, $2)
     ON CONFLICT (recipe_id)
     DO UPDATE SET data = EXCLUDED.data, cached_at = NOW()`,
    [id, data]
  );

  return data;
};

// DummyJSON supports one filter at a time: q > tag > mealType
const searchRecipes = async ({ q, tag, mealType, page, limit }) => {
  const skip = (page - 1) * limit;
  const paging = `limit=${limit}&skip=${skip}`;
  let url = `${BASE_URL}?${paging}`;

  if (q) url = `${BASE_URL}/search?q=${encodeURIComponent(q)}&${paging}`;
  else if (tag) url = `${BASE_URL}/tag/${encodeURIComponent(tag)}?${paging}`;
  else if (mealType) url = `${BASE_URL}/meal-type/${encodeURIComponent(mealType)}?${paging}`;

  const data = await fetchJson(url);
  return data || { recipes: [], total: 0 };
};

module.exports = { getRecipeById, searchRecipes };