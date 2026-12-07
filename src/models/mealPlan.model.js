const { pool } = require('../config/db');

// Create a new meal plan
const createMealPlan = async (userId, title, weekStartDate) => {
    const result = await pool.query(
        `INSERT INTO meal_plans (
            user_id,
            title,
            week_start_date
        )
        VALUES ($1, $2, $3)
        RETURNING *`,
        [userId, title, weekStartDate]
    );

    return result.rows[0];
};

// Retrieve all meal plans belonging to a user
const findMealPlansByUserId = async (userId) => {
    const result = await pool.query(
        `SELECT *
         FROM meal_plans
         WHERE user_id = $1
         ORDER BY week_start_date DESC, id DESC`,
        [userId]
    );

    return result.rows;
};

// Retrieve a specific meal plan
const findMealPlanById = async (planId, userId) => {
    const result = await pool.query(
        `SELECT *
         FROM meal_plans
         WHERE id = $1 AND user_id = $2`,
        [planId, userId]
    );

    return result.rows[0];
};

// Update an existing meal plan
const updateMealPlan = async (
    planId,
    userId,
    title,
    weekStartDate
) => {
    const result = await pool.query(
        `UPDATE meal_plans
         SET title = $1,
             week_start_date = $2,
             updated_at = NOW()
         WHERE id = $3 AND user_id = $4
         RETURNING *`,
        [title, weekStartDate, planId, userId]
    );

    return result.rows[0];
};

// Delete a meal plan
const deleteMealPlan = async (planId, userId) => {
    const result = await pool.query(
        `DELETE FROM meal_plans
         WHERE id = $1 AND user_id = $2
         RETURNING id`,
        [planId, userId]
    );

    return result.rows[0];
};

module.exports = {
    createMealPlan,
    findMealPlansByUserId,
    findMealPlanById,
    updateMealPlan,
    deleteMealPlan
};