const Joi = require('joi');

// Validate a PostgreSQL integer ID
const idSchema = Joi.number()
    .integer()
    .positive()
    .max(2147483647);

// Validate a Monday starting date
const weekStartDateSchema = Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .custom((value, helpers) => {
        const date = new Date(`${value}T00:00:00Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== value ||
            date.getUTCFullYear() < 1
        ) {
            return helpers.error('any.invalid');
        }

        if (date.getUTCDay() !== 1) {
            return helpers.error('date.monday');
        }

        return value;
    })
    .messages({
        'string.pattern.base':
            'Week start date must use YYYY-MM-DD format',

        'any.invalid':
            'Week start date must be a valid calendar date',

        'date.monday':
            'Week start date must be a Monday'
    });

// Create meal plan validation
const createMealPlanSchema = Joi.object({
    title: Joi.string()
        .trim()
        .min(2)
        .max(150)
        .required(),

    week_start_date: weekStartDateSchema.required()
}).required();

// Update meal plan validation
const updateMealPlanSchema = Joi.object({
    title: Joi.string()
        .trim()
        .min(2)
        .max(150)
        .required(),

    week_start_date: weekStartDateSchema.required()
}).required();

// Add recipe validation
const addMealPlanItemSchema = Joi.object({
    recipe_id: idSchema.required(),

    day_of_week: Joi.string()
        .trim()
        .lowercase()
        .valid(
            'monday',
            'tuesday',
            'wednesday',
            'thursday',
            'friday',
            'saturday',
            'sunday'
        )
        .required(),

    meal_type: Joi.string()
        .trim()
        .lowercase()
        .valid(
            'breakfast',
            'lunch',
            'dinner'
        )
        .required(),

    servings: Joi.number()
        .integer()
        .min(1)
        .max(100)
        .default(1)
}).required();

// Remove recipe assignment validation
const deleteMealPlanItemSchema = Joi.object({
    item_id: idSchema.required()
}).required();

// Validate meal plan ID from URL parameters
const mealPlanParamsSchema = Joi.object({
    id: idSchema.required()
}).required();

module.exports = {
    createMealPlanSchema,
    updateMealPlanSchema,
    addMealPlanItemSchema,
    deleteMealPlanItemSchema,
    mealPlanParamsSchema
};