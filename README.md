# Meal Planner API

## Project Overview

The **Meal Planner API** is a RESTful backend application that enables users to discover recipes, create and manage weekly meal plans, access nutritional information and automatically generate grocery lists from their selected meals.

The application is built with Node.js, Express.js and PostgreSQL. It uses JWT authentication, input validation, external recipe and nutrition providers, database caching and protected API endpoints.

The project was developed as a standalone backend capstone project using a feature-branch Git workflow.

## Project Objectives

- Provide secure user registration and authentication.
- Integrate an external recipe API for recipe discovery and search.
- Allow authenticated users to save and manage favourite recipes.
- Enable users to create, retrieve, update and delete weekly meal plans.
- Assign recipes to specific days and meal types.
- Retrieve nutritional information for meal plans and ingredients.
- Automatically generate grocery lists from assigned recipes.
- Aggregate duplicate ingredients and synchronize grocery-list changes.
- Allow users to track purchased grocery items.
- Implement input validation, resource ownership checks and consistent error handling.

## Technology Stack

| Technology         | Purpose                                   |
| ------------------ | ----------------------------------------- |
| Node.js            | JavaScript runtime                        |
| Express.js         | REST API framework                        |
| PostgreSQL         | Relational database                       |
| pg                 | PostgreSQL connection pooling and queries |
| bcrypt             | Password hashing                          |
| JSON Web Token     | Authentication                            |
| Joi                | Request validation                        |
| dotenv             | Environment variable management           |
| Helmet             | HTTP security headers                     |
| CORS               | Cross-origin resource sharing             |
| Morgan             | HTTP request logging                      |
| express-rate-limit | Request rate limiting                     |
| Nodemon            | Development server                        |
| node:test          | Automated unit testing                    |
| Postman            | API testing                               |
| Git and GitHub     | Version control and collaboration         |

## External APIs

### DummyJSON Recipes API

Used for:

- Recipe discovery and search.
- Retrieving individual recipes.
- Accessing recipe ingredients and other recipe information.

Provider: https://dummyjson.com/recipes

The application caches retrieved recipes in PostgreSQL to reduce repeated external requests.

### USDA FoodData Central API

Used to retrieve nutritional information for ingredients.

Provider: https://fdc.nal.usda.gov/api-guide.html

The application uses the USDA FoodData Central food search endpoint to retrieve nutritional values, including:

- Protein
- Fat
- Carbohydrates

Nutritional values are represented per 100 g where available. Results are cached in PostgreSQL.

The USDA API requires an API key configured through the environment.

**Ingredient quantity limitation:** The recipe provider may return ingredient names without exact quantities or measurement units. The application preserves unknown quantities rather than inventing measurements or calculating unsupported totals.

## Project Structure

```text
meal-planner-api/
├── database/
│   ├── schema.sql
│   └── migrations/
│       ├── 003_create_meal_plans.sql
│       ├── 004_create_meal_plan_items.sql
│       └── 006_create_grocery_items.sql
├── docs/
│   ├── API.md
│   └── meal-planner-api.postman_collection.json
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── favorite.controller.js
│   │   ├── grocery.controller.js
│   │   ├── ingredientNutrition.controller.js
│   │   ├── mealPlan.controller.js
│   │   ├── nutrition.controller.js
│   │   └── recipe.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   ├── validate.middleware.js
│   │   └── validateRequest.middleware.js
│   ├── models/
│   │   ├── grocery.model.js
│   │   ├── mealPlan.model.js
│   │   ├── mealPlanItem.model.js
│   │   └── user.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── favorite.routes.js
│   │   ├── grocery.routes.js
│   │   ├── ingredientNutrition.routes.js
│   │   ├── mealPlan.routes.js
│   │   ├── nutrition.routes.js
│   │   └── recipe.routes.js
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── grocery.service.js
│   │   ├── mealPlan.service.js
│   │   ├── nutrition.service.js
│   │   ├── recipe.service.js
│   │   └── usda.service.js
│   ├── utils/
│   │   ├── ingredient.js
│   │   └── jwt.js
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── grocery.validator.js
│   │   ├── mealPlan.validator.js
│   │   ├── nutrition.validator.js
│   │   └── recipe.validator.js
│   ├── app.js
│   └── server.js
├── sql/
│   ├── 003_recipes_favorites.sql
│   └── 004_nutrition_cache.sql
├── tests/
│   ├── ingredient.test.js
│   └── security-checks.ps1
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Prerequisites

Before running the project, install:

- Node.js 18 or newer (a supported LTS release is recommended).
- npm.
- PostgreSQL.
- Git.
- Postman (optional, for API testing).
- pgAdmin (optional, for database management).

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/ADEIFE-17/meal-planner-api.git
cd meal-planner-api
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Create the PostgreSQL database

Create a database named `meal_planner_db` using pgAdmin or the PostgreSQL command line.

```sql
CREATE DATABASE meal_planner_db;
```

Run this command while connected to an existing database such as `postgres`.

### 4. Initialize the database schema

Connect to `meal_planner_db` and execute:

```bash
psql -U postgres -d meal_planner_db -f database/schema.sql
```

Run the available migrations in the required order:

```bash
psql -U postgres -d meal_planner_db -v ON_ERROR_STOP=1 -f database/migrations/003_create_meal_plans.sql

psql -U postgres -d meal_planner_db -v ON_ERROR_STOP=1 -f database/migrations/004_create_meal_plan_items.sql

psql -U postgres -d meal_planner_db -v ON_ERROR_STOP=1 -f database/migrations/006_create_grocery_items.sql
```

Alternatively, open each SQL file in pgAdmin's Query Tool and execute its contents against `meal_planner_db`.

The users table must exist before meal plans are created, and meal plans must exist before their dependent records are created.

After the database schema and migrations have been applied, create the recipe cache, favourites and nutrition cache tables by running these additional SQL scripts:

```bash
psql -U postgres -d meal_planner_db -v ON_ERROR_STOP=1 -f sql/003_recipes_favorites.sql

psql -U postgres -d meal_planner_db -v ON_ERROR_STOP=1 -f sql/004_nutrition_cache.sql
```

Run these scripts after `database/schema.sql` because the favourites table references the `users` table. They can also be executed individually through pgAdmin's Query Tool, connected to `meal_planner_db`.

### 5. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a template.

```env
PORT=5001
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=meal_planner_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password

JWT_SECRET=your_generated_jwt_secret
JWT_EXPIRES_IN=1d

USDA_API_KEY=your_usda_api_key
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`.

Obtain a USDA FoodData Central API key from:

https://fdc.nal.usda.gov/api-key-signup.html

The recipe provider URL is currently defined in the recipe service.

Never commit `.env`, actual passwords, JWT tokens or API keys to GitHub.

### 6. Start the development server

```bash
npm run dev
```

To start without Nodemon:

```bash
npm start
```

Expected startup messages:

```text
PostgreSQL database connected successfully.
Server is running on port 5001
```

## Available Scripts

| Command       | Description                                 |
| ------------- | ------------------------------------------- |
| `npm start`   | Starts the production-style Node.js server  |
| `npm run dev` | Starts the development server using Nodemon |
| `npm test`    | Runs the automated Node.js test suite       |

## Base URL

```text
http://localhost:5001
```

All versioned API endpoints use:

```text
/api/v1
```

## API Endpoints

The application exposes the following route groups.

| Method | Endpoint                         | Description                                | Access    |
| ------ | -------------------------------- | ------------------------------------------ | --------- |
| GET    | `/`                              | API server status                          | Public    |
| GET    | `/api/v1/health`                 | API health check                           | Public    |
| POST   | `/api/v1/auth/register`          | Register a user                            | Public    |
| POST   | `/api/v1/auth/login`             | Authenticate a user                        | Public    |
| GET    | `/api/v1/auth/me`                | Retrieve authenticated user profile        | Protected |
| GET    | `/api/v1/recipes`                | Search and retrieve recipes                | Public    |
| GET    | `/api/v1/recipes/:id`            | Retrieve an individual recipe              | Public    |
| POST   | `/api/v1/favorites`              | Add a favourite recipe                     | Protected |
| GET    | `/api/v1/favorites`              | Retrieve favourite recipes                 | Protected |
| DELETE | `/api/v1/favorites/:id`          | Remove a favourite recipe                  | Protected |
| POST   | `/api/v1/plans`                  | Create a meal plan                         | Protected |
| GET    | `/api/v1/plans`                  | Retrieve personal meal plans               | Protected |
| GET    | `/api/v1/plans/:id`              | Retrieve a meal plan and its items         | Protected |
| PUT    | `/api/v1/plans/:id`              | Update a meal plan                         | Protected |
| DELETE | `/api/v1/plans/:id`              | Delete a meal plan                         | Protected |
| POST   | `/api/v1/plans/:id/items`        | Assign a recipe to a meal plan             | Protected |
| DELETE | `/api/v1/plans/:id/items`        | Remove a recipe assignment                 | Protected |
| GET    | `/api/v1/plans/:id/grocery-list` | Retrieve and generate a grocery list       | Protected |
| PATCH  | `/api/v1/grocery-items/:id`      | Update grocery purchase status             | Protected |
| GET    | `/api/v1/plans/:id/nutrition`    | Retrieve meal-plan nutritional information | Protected |

The application also exposes ingredient nutrition functionality under `/api/v1/nutrition`.

For the exact request methods, parameters and body requirements of every nutrition endpoint, import the supplied Postman collection.

All protected endpoints require a valid JWT Bearer token.

### Successful Response

Example root or health-check response:

```json
{
  "success": true,
  "message": "Meal Planner API is running!"
}
```

### Invalid Route Response

Status: `404 Not Found`

```json
{
  "success": false,
  "message": "Route not found"
}
```

## Authentication

The API uses JWT access tokens and bcrypt password hashing.

Registration and login return user information and an access token. Protected endpoints require:

```http
Authorization: Bearer <access_token>
```

### Register User

**POST** `/api/v1/auth/register`

Request body:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "TestPassword123!"
}
```

Validation requirements:

- Name: 2–100 characters.
- Email: valid email address, maximum 255 characters and unique.
- Password: minimum 8 characters and maximum 72 UTF-8 bytes.

Successful response: `201 Created`.

### Login User

**POST** `/api/v1/auth/login`

Request body:

```json
{
  "email": "test@example.com",
  "password": "TestPassword123!"
}
```

Successful response: `200 OK`.

The response includes the authenticated user's details and JWT access token.

### Get User Profile

**GET** `/api/v1/auth/me`

Required header:

```http
Authorization: Bearer <access_token>
```

Successful response: `200 OK`.

Password hashes are never returned in API responses.

### Authentication Error Responses

| Status                    | Description                                              |
| ------------------------- | -------------------------------------------------------- |
| 400 Bad Request           | Invalid or missing request data                          |
| 401 Unauthorized          | Invalid credentials or missing, invalid or expired token |
| 409 Conflict              | Email address already registered                         |
| 429 Too Many Requests     | Authentication rate limit exceeded                       |
| 500 Internal Server Error | Unexpected server error                                  |

## Recipe Management

Recipe functionality integrates with the DummyJSON Recipes API.

The recipe service supports:

- Recipe discovery and search.
- Recipe retrieval by ID.
- Search and filtering.
- Pagination.
- Recipe caching in PostgreSQL.
- Handling missing recipes.
- Handling unavailable external providers.

Recipe responses are cached for up to 24 hours.

The service handles upstream provider failures and returns an appropriate service error rather than exposing internal provider errors.

## Favourite Recipe Management

Authenticated users can:

- Add recipes to their favourites.
- Retrieve their saved favourite recipes.
- Remove recipes from their favourites.

Favourite records are associated with individual users. Ownership checks prevent users from accessing or deleting another user's favourite records.

## Weekly Meal Plan Management

All meal plan endpoints require:

```http
Authorization: Bearer <access_token>
```

Users can only access their own meal plans.

### Create a Meal Plan

**POST** `/api/v1/plans`

Request body:

```json
{
  "title": "My Weekly Meal Plan",
  "week_start_date": "2026-12-14"
}
```

Successful response: `201 Created`.

### Retrieve Meal Plans

- `GET /api/v1/plans` retrieves the authenticated user's meal plans.
- `GET /api/v1/plans/:id` retrieves a specific meal plan and its assigned items.

### Update a Meal Plan

**PUT** `/api/v1/plans/:id`

Request body:

```json
{
  "title": "Updated Healthy Meal Plan",
  "week_start_date": "2026-12-21"
}
```

Successful response: `200 OK`.

### Delete a Meal Plan

**DELETE** `/api/v1/plans/:id`

Successful response: `200 OK`.

Dependent meal plan items and grocery items are removed through database cascade deletion where their migrations have been applied.

### Assign a Recipe

**POST** `/api/v1/plans/:id/items`

Request body:

```json
{
  "recipe_id": 1,
  "day_of_week": "monday",
  "meal_type": "breakfast",
  "servings": 2
}
```

The service checks meal plan ownership and verifies that the requested recipe exists before assigning it.

Successful response: `201 Created`.

Duplicate assignments to the same meal slot are rejected with `409 Conflict`.

### Remove a Recipe Assignment

**DELETE** `/api/v1/plans/:id/items`

Request body:

```json
{
  "item_id": 1
}
```

The operation checks ownership before removing the assignment.

A missing or inaccessible assignment returns `404 Not Found`.

### Meal Plan Validation

- Title: 2–150 characters.
- Week start date: valid date in `YYYY-MM-DD` format, falling on Monday.
- Plan, recipe and item IDs: positive integers.
- Day of week: Monday through Sunday.
- Meal type: breakfast, lunch or dinner.
- Servings: integer from 1 to 100.

## Nutrition Management

The application integrates nutrition functionality using USDA FoodData Central.

### Meal Plan Nutrition

The meal plan nutrition endpoint retrieves nutritional information associated with the recipes assigned to a user's meal plan.

**GET** `/api/v1/plans/:id/nutrition`

The endpoint is protected and checks meal plan ownership.

### Ingredient Nutrition

Ingredient nutrition functionality is available under:

```text
/api/v1/nutrition
```

The USDA service:

1. Normalizes the ingredient search term.
2. Checks the PostgreSQL nutrition cache.
3. Searches USDA FoodData Central when no valid cached result exists.
4. Selects a matching food record.
5. Extracts available protein, fat and carbohydrate values.
6. Stores the result in the nutrition cache.

Nutrition results are cached for up to 30 days.

Nutritional values are returned per 100 g where available.

If the provider is not configured or unavailable, the service returns an appropriate error response.

## Grocery List Management

The grocery-list feature automatically generates a grocery list from recipes assigned to a user's meal plan.

**GET** `/api/v1/plans/:id/grocery-list`

The service:

1. Verifies that the meal plan belongs to the authenticated user.
2. Retrieves the recipes assigned to the plan.
3. Retrieves their ingredients.
4. Normalizes ingredient names and supported measurement units.
5. Aggregates matching ingredients.
6. Synchronizes the generated items with the database.
7. Returns the grocery list and purchase summary.

The response includes:

- `meal_plan_id`
- `total_items`
- `bought_items`
- `remaining_items`
- `items`

### Grocery Item Structure

Each grocery item includes:

- Item ID.
- Meal plan ID.
- Ingredient name.
- Quantity, where known.
- Measurement unit, where known.
- Purchase status.
- Creation and update timestamps.

### Update Purchase Status

**PATCH** `/api/v1/grocery-items/:id`

Request body:

```json
{
  "is_bought": true
}
```

Successful response: `200 OK`.

Set `is_bought` to `false` to mark an item as not purchased.

Only valid Boolean values are accepted.

### Ingredient Processing

The ingredient utility supports:

- Trimming unnecessary whitespace.
- Normalizing ingredient capitalization.
- Normalizing supported measurement unit aliases.
- Combining duplicate ingredient names.
- Aggregating quantities where compatible and known.
- Keeping different measurement units separate.
- Preserving unknown quantities as `null`.
- Handling empty and invalid ingredient collections.

The grocery synchronization process uses database transactions and upserts.

It also:

- Removes ingredients no longer required by the meal plan.
- Preserves purchase status for ingredients that remain unchanged.
- Allows the grocery list to be regenerated when meal plan assignments change.
- Removes dependent grocery records when their meal plan is deleted.

**Quantity limitation:** DummyJSON ingredient data does not consistently provide quantities or measurement units. The application therefore does not invent quantities or claim unsupported serving-based scaling.

### Grocery Error Responses

| Status                    | Description                                        |
| ------------------------- | -------------------------------------------------- |
| 400 Bad Request           | Invalid request body or identifier                 |
| 401 Unauthorized          | Missing, invalid or expired access token           |
| 404 Not Found             | Resource does not exist or belongs to another user |
| 500 Internal Server Error | Unexpected server error                            |
| 502 Bad Gateway           | External provider unavailable                      |

## Database Design

The application uses PostgreSQL for persistent storage.

### Users

Stores registered user accounts.

| Column        | Data type    | Description                |
| ------------- | ------------ | -------------------------- |
| id            | INTEGER      | Primary key                |
| name          | VARCHAR(100) | User name                  |
| email         | VARCHAR(255) | Unique email address       |
| password_hash | VARCHAR(255) | Hashed password            |
| created_at    | TIMESTAMPTZ  | Account creation timestamp |

### Meal Plans

Stores weekly meal plans created by users.

| Column          | Data type    | Description           |
| --------------- | ------------ | --------------------- |
| id              | INTEGER      | Primary key           |
| user_id         | INTEGER      | Foreign key to users  |
| title           | VARCHAR(150) | Meal plan title       |
| week_start_date | DATE         | Monday starting date  |
| created_at      | TIMESTAMPTZ  | Creation timestamp    |
| updated_at      | TIMESTAMPTZ  | Last update timestamp |

### Meal Plan Items

Stores recipes assigned to meal plans.

| Column       | Data type   | Description                |
| ------------ | ----------- | -------------------------- |
| id           | INTEGER     | Primary key                |
| meal_plan_id | INTEGER     | Foreign key to meal plans  |
| recipe_id    | INTEGER     | External recipe ID         |
| day_of_week  | VARCHAR(10) | Assigned weekday           |
| meal_type    | VARCHAR(20) | Breakfast, lunch or dinner |
| servings     | INTEGER     | Number of servings         |
| created_at   | TIMESTAMPTZ | Creation timestamp         |

A uniqueness constraint prevents duplicate assignments of the same recipe to the same meal slot.

### Grocery Items

Stores generated grocery-list ingredients.

| Column       | Data type     | Description               |
| ------------ | ------------- | ------------------------- |
| id           | INTEGER       | Primary key               |
| meal_plan_id | INTEGER       | Foreign key to meal plans |
| ingredient   | TEXT          | Ingredient name           |
| quantity     | NUMERIC(12,3) | Nullable quantity         |
| unit         | VARCHAR(50)   | Nullable measurement unit |
| is_bought    | BOOLEAN       | Purchase status           |
| created_at   | TIMESTAMPTZ   | Creation timestamp        |
| updated_at   | TIMESTAMPTZ   | Last update timestamp     |

A unique expression index prevents duplicate normalized ingredient names and units within the same meal plan.

### Additional Tables

The application also uses:

- `favorites` — stores users' favourite recipes.
- `recipe_cache` — stores cached recipe responses.
- `nutrition_cache` — stores cached ingredient nutrition results.

## API Testing

The Postman collection is available at:

```text
docs/meal-planner-api.postman_collection.json
```

Import this file into Postman to test the API.

Ensure PostgreSQL is running, the environment variables are configured and the server is listening on port 5001.

### JWT Token Management

The login request can save the returned access token as a Postman collection variable.

Example post-response script:

```javascript
pm.collectionVariables.unset("access_token");

if (pm.response.code === 200) {
  const response = pm.response.json();

  if (response.success && response.data?.token) {
    pm.collectionVariables.set("access_token", response.data.token);
  }
}
```

For protected requests, configure Bearer Token authentication using:

```text
{{access_token}}
```

Run the login request before making authenticated requests.

### Meal Plan and Grocery Variables

Use collection variables such as:

```text
meal_plan_id
grocery_item_id
access_token
```

Ensure the IDs belong to the authenticated test user.

Remove real credentials, tokens and sensitive response data before exporting or sharing the Postman collection.

### Manual API Testing

The following functional areas have been tested during local development:

| Feature                                             | Verification |
| --------------------------------------------------- | ------------ |
| Root and health endpoints                           | Passed       |
| Unknown route handling                              | Passed       |
| User registration and login                         | Passed       |
| JWT authentication                                  | Passed       |
| Invalid credentials and tokens                      | Passed       |
| Duplicate registration                              | Passed       |
| Meal plan creation and retrieval                    | Passed       |
| Meal plan updates and deletion                      | Passed       |
| Recipe assignment                                   | Passed       |
| Nonexistent recipe handling                         | Passed       |
| Duplicate recipe assignment handling                | Passed       |
| Grocery-list generation                             | Passed       |
| Grocery purchase status updates                     | Passed       |
| Grocery synchronization after recipe removal        | Passed       |
| Purchase status preservation during synchronization | Passed       |
| Cross-user resource access restrictions             | Passed       |

### Automated Tests

Run:

```bash
npm test
```

The `tests/ingredient.test.js` suite contains 13 automated tests covering:

- Ingredient capitalization normalization.
- Whitespace handling.
- Invalid ingredient input.
- Measurement unit normalization.
- Plain ingredient parsing.
- Duplicate ingredient aggregation.
- Known quantity aggregation.
- Different measurement units.
- Unknown quantities.
- Incomplete totals.
- Empty ingredient lists.
- Invalid ingredient collections.
- Non-array ingredient input.

**Latest verified execution:**

```text
tests 13
pass 13
fail 0
```

### Security Checks

The additional PowerShell security test script is:

```text
tests/security-checks.ps1
```

Run it from Git Bash using:

```bash
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tests/security-checks.ps1
```

The script checks:

- Cross-user meal plan access.
- Cross-user favourite access.
- Requests without authentication.
- Invalid recipe IDs.
- Invalid request data.
- Search pagination limits.
- Ingredient validation.
- Rate limiting.

**Latest verified execution: 13 security checks passed.**

These security checks are separate from the 13 automated tests run by `npm test`.

## Security

### Implemented Security Measures

- Password hashing using bcrypt.
- JWT authentication and token expiry.
- Protected route middleware.
- Joi request validation.
- Email normalization.
- Unique email constraint.
- Parameterized SQL queries.
- Authentication rate limiting.
- Recipe search rate limiting.
- Security headers using Helmet.
- JSON request body size limit of 100 KB.
- Environment-based secret management.
- Consistent error responses.
- Password hashes excluded from API responses.
- Meal plan ownership verification.
- Favourite resource ownership verification.
- Grocery item ownership verification.
- Input validation for meal plan and grocery endpoints.
- Database foreign keys and uniqueness constraints.
- Transactional grocery-list synchronization.
- Cascade deletion for dependent database records.

### Production Considerations

The current configuration is intended for development and assessment.

Before production deployment, additional measures should include:

- HTTPS configuration.
- Restrictive CORS configuration.
- A database account with limited privileges.
- A shared rate-limit store for multiple application instances.
- Production environment configuration.
- Monitoring, logging and backup procedures.

## Development Roadmap

| Task                                                | Status      |
| --------------------------------------------------- | ----------- |
| Project initialization and configuration            | Completed   |
| PostgreSQL connection                               | Completed   |
| Express server configuration                        | Completed   |
| Authentication and authorization                    | Completed   |
| Authentication validation and rate limiting         | Completed   |
| Recipe API integration                              | Completed   |
| Favourite recipe management                         | Completed   |
| Weekly meal plan CRUD                               | Completed   |
| Recipe assignment and removal integration           | Completed   |
| Meal plan ownership verification                    | Completed   |
| USDA nutrition integration                          | Implemented |
| Ingredient nutrition caching                        | Implemented |
| Grocery-list database implementation                | Completed   |
| Ingredient normalization and aggregation            | Completed   |
| Automatic grocery-list generation                   | Completed   |
| Grocery purchase status management                  | Completed   |
| Grocery synchronization                             | Completed   |
| Cross-user security checks                          | Completed   |
| Automated ingredient tests                          | 13 passed   |
| Manual security checks                              | 13 passed   |
| Postman API documentation                           | Available   |
| Final pull request review and integration into main | Completed   |

## Git Workflow

The project uses Git and GitHub for version control and collaboration.

The `main` branch serves as the integration branch. New features are developed on separate feature branches and submitted through pull requests.

No separate `dev` branch is required.

### Feature Branches

| Branch                                 | Responsibility                             |
| -------------------------------------- | ------------------------------------------ |
| `main`                                 | Integrated project code                    |
| `feature/project-setup`                | Initial backend and database configuration |
| `feature/authentication`               | Registration, login and JWT authentication |
| `feature/recipes`                      | Recipe discovery, search and caching       |
| `feature/favorites`                    | Favourite recipe management                |
| `feature/meal-plans`                   | Weekly meal plan management                |
| `feature/meal-plan-recipe-integration` | Recipe assignment and integration          |
| `feature/nutrition`                    | Nutrition integration                      |
| `feature/grocery-list`                 | Grocery generation and purchase management |
| `feature/testing-security`             | Testing and security improvements          |

Feature branches should be tested before merging into `main`.

### Completed Integration

The meal-plan recipe integration was submitted through pull request **#10 – Complete Meal Planner API Integration** and successfully merged into `main` on 12 December 2026.

The local `main` branch was subsequently updated from `origin/main`, and the working tree was confirmed clean.

## Contributors

This project was developed collaboratively by:

- **Adeniyi Olamide Adeife** – ADEIFE-17
- **Adole Ngueyye** – Ngueyye

## Project Status

The Meal Planner API has implemented its main backend functionality, including authentication, recipe discovery, favourites, meal planning, nutrition lookup and grocery-list management.

The latest development work includes the integration of recipes into meal plans and automatic grocery-list generation and synchronization.

The application has undergone functional testing, ingredient utility testing and additional security checks.

The latest recorded results are:

- 13 automated ingredient tests passed.
- 13 additional security checks passed.
- Recipe-to-meal-plan integration verified.
- Grocery generation and synchronization verified.
- Grocery purchase status persistence verified.
- Cross-user access restrictions verified.

The main integration pull request has been merged into `main`. The repository's local `main` branch was synchronized with `origin/main`, and the working tree was confirmed clean after the merge.

## Repository

GitHub:

https://github.com/ADEIFE-17/meal-planner-api

## Conclusion

The Meal Planner API demonstrates the development of a RESTful backend application using Node.js, Express.js and PostgreSQL. It brings together authentication, external API integration, meal planning, nutrition lookup and grocery-list automation within a structured backend architecture.

The project also demonstrates database design, API validation, secure resource access, external service handling, automated testing and collaborative Git workflows.
