const Joi = require('joi');

const recipeQuerySchema = Joi.object({
  q: Joi.string().trim().max(100),
  tag: Joi.string().trim().max(50),
  mealType: Joi.string().trim().max(50),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10)
});

const recipeIdSchema = Joi.object({
  id: Joi.number().integer().min(1).max(2147483647).required()
});

const favoriteSchema = Joi.object({
  recipeId: Joi.number().integer().min(1).max(2147483647).required()
});

module.exports = { recipeQuerySchema, recipeIdSchema, favoriteSchema };