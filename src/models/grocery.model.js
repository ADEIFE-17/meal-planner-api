const { pool } = require("../config/db");

// Retrieve grocery items belonging to a user's meal plan
const findGroceryItemsByPlanId = async (planId, userId) => {
  const result = await pool.query(
    `SELECT gi.*
         FROM grocery_items gi
         INNER JOIN meal_plans mp
             ON gi.meal_plan_id = mp.id
         WHERE gi.meal_plan_id = $1
         AND mp.user_id = $2
         ORDER BY gi.ingredient ASC,
                  gi.unit ASC,
                  gi.id ASC`,
    [planId, userId],
  );

  return result.rows;
};

// Retrieve a specific grocery item
const findGroceryItemById = async (itemId, userId) => {
  const result = await pool.query(
    `SELECT gi.*
         FROM grocery_items gi
         INNER JOIN meal_plans mp
             ON gi.meal_plan_id = mp.id
         WHERE gi.id = $1
         AND mp.user_id = $2`,
    [itemId, userId],
  );

  return result.rows[0];
};

// Update the purchase status of a grocery item
const updateGroceryItemStatus = async (itemId, userId, isBought) => {
  const result = await pool.query(
    `UPDATE grocery_items gi
         SET is_bought = $1,
             updated_at = NOW()
         FROM meal_plans mp
         WHERE gi.meal_plan_id = mp.id
         AND gi.id = $2
         AND mp.user_id = $3
         RETURNING gi.*`,
    [isBought, itemId, userId],
  );

  return result.rows[0];
};

const upsertGroceryItems = async (planId, items) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (const item of items) {
      await client.query(
        `INSERT INTO grocery_items
          (meal_plan_id, ingredient, quantity, unit)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (
           meal_plan_id,
           (LOWER(TRIM(ingredient))),
           (COALESCE(LOWER(TRIM(unit)), ''))
         )
         DO UPDATE SET
           quantity = EXCLUDED.quantity,
           updated_at = NOW()`,
        [planId, item.ingredient, item.quantity, item.unit],
      );
    }

    await client.query(
      `DELETE FROM grocery_items gi
   WHERE gi.meal_plan_id = $1
   AND NOT EXISTS (
     SELECT 1
     FROM jsonb_to_recordset($2::jsonb)
       AS current(ingredient TEXT, unit TEXT)
     WHERE LOWER(TRIM(gi.ingredient)) =
           LOWER(TRIM(current.ingredient))
       AND COALESCE(LOWER(TRIM(gi.unit)), '') =
           COALESCE(LOWER(TRIM(current.unit)), '')
   )`,
      [
        planId,
        JSON.stringify(
          items.map(({ ingredient, unit }) => ({ ingredient, unit })),
        ),
      ],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  findGroceryItemsByPlanId,
  findGroceryItemById,
  updateGroceryItemStatus,
  upsertGroceryItems,
};
