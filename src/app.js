
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/auth.routes');
const mealPlanRoutes = require('./routes/mealPlan.routes');
const recipeRoutes = require('./routes/recipe.routes');
const favoriteRoutes = require('./routes/favorite.routes');
const nutritionRoutes = require('./routes/nutrition.routes');
const ingredientNutritionRoutes = require('./routes/ingredientNutrition.routes');
const groceryRoutes = require('./routes/grocery.routes');

const app = express();

// Global middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(morgan('dev'));

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Meal Planner API is running!'
  });
});

// Health check route
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Meal Planner API is running!'
  });
});

// Authentication routes
app.use('/api/v1/auth', authRoutes);

// Meal plan routes
app.use('/api/v1/plans', mealPlanRoutes);

// Recipe routes
app.use('/api/v1/recipes', recipeRoutes);

// Favourite routes
app.use('/api/v1/favorites', favoriteRoutes);

// Nutrition routes
app.use('/api/v1/plans', nutritionRoutes);

// Ingredient nutrition routes
app.use('/api/v1/nutrition', ingredientNutritionRoutes);

// Grocery list routes
app.use('/api/v1', groceryRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  const status = err.status || 500;

  res.status(status).json({
    success: false,
    message: status >= 500
      ? 'Internal Server Error'
      : err.message
  });
});

module.exports = app;
