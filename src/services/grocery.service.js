const {
    findMealPlanById
} = require('../models/mealPlan.model');

const {
    findItemsByPlanId
} = require('../models/mealPlanItem.model');

const {
    updateGroceryItemStatus
} = require('../models/grocery.model');

// Create an application error
const createError = (message, status) => {
    const error = new Error(message);
    error.status = status;

    return error;
};

// Generate and retrieve a grocery list
const getGroceryList = async (planId, userId) => {
    const plan = await findMealPlanById(
        planId,
        userId
    );

    if (!plan) {
        throw createError('Meal plan not found', 404);
    }

    const mealItems = await findItemsByPlanId(
        planId,
        userId
    );

    // An empty meal plan requires no groceries
    if (mealItems.length === 0) {
        return {
            meal_plan_id: planId,
            total_items: 0,
            bought_items: 0,
            remaining_items: 0,
            items: []
        };
    }

    // Automatic generation requires recipe integration
    throw createError(
        'Recipe service integration is not yet available',
        503
    );
};

// Update grocery item purchase status
const updateItemStatus = async (
    itemId,
    userId,
    data
) => {
    const item = await updateGroceryItemStatus(
        itemId,
        userId,
        data.is_bought
    );

    if (!item) {
        throw createError(
            'Grocery item not found',
            404
        );
    }

    return item;
};

module.exports = {
    getGroceryList,
    updateItemStatus
};