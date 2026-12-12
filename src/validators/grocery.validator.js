const Joi = require('joi');

// Validate PostgreSQL integer IDs
const idSchema = Joi.number()
    .integer()
    .positive()
    .max(2147483647)
    .required();

// Validate meal plan and grocery item IDs
const groceryParamsSchema = Joi.object({
    id: idSchema
}).required();

// Validate grocery item purchase status
const updateGroceryItemSchema = Joi.object({
    is_bought: Joi.boolean()
        .strict()
        .required()
}).required();

module.exports = {
    groceryParamsSchema,
    updateGroceryItemSchema
};