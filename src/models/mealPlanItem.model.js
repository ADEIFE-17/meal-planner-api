const { pool } = require('../config/db');

// Add a recipe to a meal plan
const addMealPlanItem = async (
    planId,
    userId,
    recipeId,
    dayOfWeek,
    mealType,
    servings
) => {
    const result = await pool.query(
        `INSERT INTO meal_plan_items (
            meal_plan_id,
            recipe_id,
            day_of_week,
            meal_type,
            servings
        )
        SELECT id, $3, $4, $5, $6
        FROM meal_plans
        WHERE id = $1 AND user_id = $2
        RETURNING *`,
        [
            planId,
            userId,
            recipeId,
            dayOfWeek,
            mealType,
            servings
        ]
    );

    return result.rows[0];
};

// Retrieve all items in a user's meal plan
const findItemsByPlanId = async (planId, userId) => {
    const result = await pool.query(
        `SELECT mpi.*
         FROM meal_plan_items mpi
         INNER JOIN meal_plans mp
             ON mpi.meal_plan_id = mp.id
         WHERE mpi.meal_plan_id = $1
         AND mp.user_id = $2

         ORDER BY
             CASE mpi.day_of_week
                 WHEN 'monday' THEN 1
                 WHEN 'tuesday' THEN 2
                 WHEN 'wednesday' THEN 3
                 WHEN 'thursday' THEN 4
                 WHEN 'friday' THEN 5
                 WHEN 'saturday' THEN 6
                 WHEN 'sunday' THEN 7
             END,
             CASE mpi.meal_type
                 WHEN 'breakfast' THEN 1
                 WHEN 'lunch' THEN 2
                 WHEN 'dinner' THEN 3
             END,
             mpi.id`,
        [planId, userId]
    );

    return result.rows;
};

// Remove a recipe assignment from a meal plan
const deleteMealPlanItem = async (
    itemId,
    planId,
    userId
) => {
    const result = await pool.query(
        `DELETE FROM meal_plan_items mpi
         USING meal_plans mp
         WHERE mpi.meal_plan_id = mp.id
         AND mpi.id = $1
         AND mp.id = $2
         AND mp.user_id = $3
         RETURNING mpi.id`,
        [itemId, planId, userId]
    );

    return result.rows[0];
};

module.exports = {
    addMealPlanItem,
    findItemsByPlanId,
    deleteMealPlanItem
};