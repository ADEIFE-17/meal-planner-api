const {
    getGroceryList,
    updateItemStatus
} = require('../services/grocery.service');

// Generate and retrieve a grocery list
const getList = async (req, res, next) => {
    try {
        const groceryList = await getGroceryList(
            req.params.id,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: 'Grocery list retrieved successfully',
            data: groceryList
        });

    } catch (error) {
        next(error);
    }
};

// Update grocery item purchase status
const updateStatus = async (req, res, next) => {
    try {
        const item = await updateItemStatus(
            req.params.id,
            req.user.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: 'Grocery item updated successfully',
            data: item
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getList,
    updateStatus
};