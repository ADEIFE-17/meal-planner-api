const { pool } = require('../config/db');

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
        [planId, userId]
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
        [itemId, userId]
    );

    return result.rows[0];
};

// Update the purchase status of a grocery item
const updateGroceryItemStatus = async (
    itemId,
    userId,
    isBought
) => {
    const result = await pool.query(
        `UPDATE grocery_items gi
         SET is_bought = $1,
             updated_at = NOW()
         FROM meal_plans mp
         WHERE gi.meal_plan_id = mp.id
         AND gi.id = $2
         AND mp.user_id = $3
         RETURNING gi.*`,
        [isBought, itemId, userId]
    );

    return result.rows[0];
};

module.exports = {
    findGroceryItemsByPlanId,
    findGroceryItemById,
    updateGroceryItemStatus
};