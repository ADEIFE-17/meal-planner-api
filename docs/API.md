# API Reference

Base URL: http://localhost:5001/api/v1
Protected routes need the header: Authorization: Bearer <token>

## Recipes (public)
- GET /recipes?q=pasta&page=1&limit=10 (also tag, mealType; limit max 50; 30 requests per minute)
- GET /recipes/:id (404 if not found)

## Favourites (token required)
- POST /favorites with body {"recipeId": 1} (201, or 409 if already saved)
- GET /favorites
- DELETE /favorites/:recipeId (recipe id, not row id)

## Nutrition (token required)
- GET /plans/:id/nutrition: calories per meal, day and week (owner only)
- GET /nutrition/ingredient?name=tomato: protein, fat and carbs per 100 g from USDA

## Meal plans and grocery list
Documented by Developer 1.

## Status codes
400 validation, 401 no or bad token, 404 not found or not yours, 409 duplicate, 429 rate limited, 502 provider unavailable
