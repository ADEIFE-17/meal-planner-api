const express = require("express");

const {
  create,
  getAll,
  getById,
  update,
  remove,
  addItem,
  removeItem,
} = require("../controllers/mealPlan.controller");

const authenticate = require("../middleware/auth.middleware");

const validate = require("../middleware/validate.middleware");

const {
  createMealPlanSchema,
  updateMealPlanSchema,
  addMealPlanItemSchema,
  deleteMealPlanItemSchema,
  mealPlanParamsSchema,
} = require("../validators/mealPlan.validator");

const router = express.Router();

// Protect all meal plan endpoints
router.use(authenticate);

// Create a meal plan
router.post("/", validate(createMealPlanSchema), create);

// Retrieve all personal meal plans
router.get("/", getAll);

// Retrieve a specific meal plan
router.get("/:id", validate(mealPlanParamsSchema, "params"), getById);

// Update a meal plan
router.put(
  "/:id",
  validate(mealPlanParamsSchema, "params"),
  validate(updateMealPlanSchema),
  update,
);

// Delete a meal plan
router.delete("/:id", validate(mealPlanParamsSchema, "params"), remove);

// Add a recipe to a meal plan
router.post(
    '/:id/items',
    validate(mealPlanParamsSchema, 'params'),
    validate(addMealPlanItemSchema),
    addItem
);

//Remove a recipe from a meal plan
router.delete(
  "/:id/items",
  validate(mealPlanParamsSchema, "params"),
  validate(deleteMealPlanItemSchema),
  removeItem,
);

module.exports = router;
