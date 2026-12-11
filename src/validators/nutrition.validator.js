const Joi = require('joi');

const ingredientQuerySchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required()
});

module.exports = { ingredientQuerySchema };
