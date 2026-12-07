const Joi = require('joi');

const registerSchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .required(),

    email: Joi.string()
        .trim()
        .lowercase()
        .email()
        .max(255)
        .required(),

    password: Joi.string()
        .min(8)
        .max(72)
        .custom((value, helpers) => {
            if (Buffer.byteLength(value, 'utf8') > 72) {
                return helpers.error('any.invalid');
            }

            return value;
        })
        .required()
        .messages({
            'any.invalid': 'Password must not exceed 72 bytes'
        })
});

const loginSchema = Joi.object({
    email: Joi.string()
        .trim()
        .lowercase()
        .email()
        .max(255)
        .required(),

    password: Joi.string()
        .max(72)
        .custom((value, helpers) => {
            if (Buffer.byteLength(value, 'utf8') > 72) {
                return helpers.error('any.invalid');
            }

            return value;
        })
        .required()
});

module.exports = {
    registerSchema,
    loginSchema
};