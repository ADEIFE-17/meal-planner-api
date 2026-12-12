const express = require('express');

const {
    getList,
    updateStatus
} = require('../controllers/grocery.controller');

const authenticate = require(
    '../middleware/auth.middleware'
);

const validate = require(
    '../middleware/validate.middleware'
);

const {
    groceryParamsSchema,
    updateGroceryItemSchema
} = require('../validators/grocery.validator');

const router = express.Router();

// Generate and retrieve grocery list
router.get(
    '/plans/:id/grocery-list',
    authenticate,
    validate(groceryParamsSchema, 'params'),
    getList
);

// Update grocery item purchase status
router.patch(
    '/grocery-items/:id',
    authenticate,
    validate(groceryParamsSchema, 'params'),
    validate(updateGroceryItemSchema),
    updateStatus
);

module.exports = router;