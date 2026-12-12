# Meal Planner API

## Project Overview

The Meal Planner API is a backend RESTful application designed to allow users to discover recipes, create weekly meal plans, track nutritional information and automatically generate grocery lists.

This project is developed as a standalone backend capstone project using Node.js, Express.js and PostgreSQL. Project setup, authentication and core weekly meal plan management have been implemented and merged into `main`. The grocery list foundation has been implemented and tested on `feature/grocery-list`. Recipe assignment and automatic grocery list generation remain dependent on recipe service integration.

## Project Objectives

- Provide secure user registration and authentication.
- Integrate an external recipe API for recipe discovery.
- Allow users to save favourite recipes.
- Enable users to create and manage weekly meal plans.
- Calculate nutritional totals per meal, day and week.
- Automatically generate combined grocery lists.
- Implement secure and consistent API error handling.

## Technology Stack

- Node.js
- Express.js
- PostgreSQL (pg)
- JSON Web Token (JWT)
- bcrypt
- Joi
- dotenv
- Helmet
- CORS
- Morgan
- Express Rate Limit
- Nodemon
- Node.js built-in test runner (`node:test`)
- Postman
- Git and GitHub

## External APIs

- DummyJSON Recipes API — planned recipe catalogue integration.
- Nutrition API — provider to be confirmed.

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
│   └── meal-planner-api.postman_collection.json
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── mealPlan.controller.js
│   │   └── grocery.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   └── validate.middleware.js
│   ├── models/
│   │   ├── user.model.js
│   │   ├── mealPlan.model.js
│   │   ├── mealPlanItem.model.js
│   │   └── grocery.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── mealPlan.routes.js
│   │   └── grocery.routes.js
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── mealPlan.service.js
│   │   └── grocery.service.js
│   ├── utils/
│   │   ├── jwt.js
│   │   └── ingredient.js
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── mealPlan.validator.js
│   │   └── grocery.validator.js
│   ├── app.js
│   └── server.js
├── tests/
│   └── ingredient.test.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Prerequisites

Before running this project, ensure the following are installed:

- Node.js 18 or newer and npm (use a supported Node.js LTS release)
- PostgreSQL
- Git
- pgAdmin (optional, for database management)
- Postman (optional, for API testing)

## Installation and Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd meal-planner-api
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Create the PostgreSQL database

Using pgAdmin or PostgreSQL, create a database named `meal_planner_db`:

```sql
CREATE DATABASE meal_planner_db;
```

Run this command while connected to an existing database such as `postgres`.

### 4. Initialize the database schema

Open the Query Tool for `meal_planner_db` in pgAdmin and execute the SQL in `database/schema.sql`.

Alternatively, use the PostgreSQL command-line tool from the project root:

```bash
psql -U postgres -d meal_planner_db -f database/schema.sql
```

The schema creates the `users` table. Next, execute the following migrations in order using pgAdmin or the command line:

```bash
psql -U postgres -d meal_planner_db -v ON_ERROR_STOP=1 -f database/migrations/003_create_meal_plans.sql
psql -U postgres -d meal_planner_db -v ON_ERROR_STOP=1 -f database/migrations/004_create_meal_plan_items.sql
psql -U postgres -d meal_planner_db -v ON_ERROR_STOP=1 -f database/migrations/006_create_grocery_items.sql
```

For pgAdmin, open each SQL file in the Query Tool connected to `meal_planner_db` and execute its entire contents. The `users` table must exist before `meal_plans`, and `meal_plans` must exist before its dependent tables.

The grocery migration is currently part of `feature/grocery-list`. When using `main` before that branch is merged, apply only the migrations available there. Recipe and favourite migrations will be added during their respective development phases.

### 5. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a template.

```env
PORT=5001
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=meal_planner_db
DB_USER=postgres
DB_PASSWORD=

JWT_SECRET=
JWT_EXPIRES_IN=1d

RECIPE_API_URL=https://dummyjson.com
NUTRITION_API_URL=
NUTRITION_API_KEY=
```

Provide your local database password and generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`. The nutrition API variables may remain empty until the integration is implemented.

Never commit `.env`, actual passwords, JWT tokens or API keys to GitHub.

### 6. Start the development server

```bash
npm run dev
```

To start the server without Nodemon:

```bash
npm start
```

Expected startup messages:

```text
PostgreSQL database connected successfully.
Server is running on port 5001
```

## Base URL

```text
http://localhost:5001
```

Versioned API endpoints use the prefix `/api/v1`.

## Available API Endpoints

| Method | Endpoint                         | Description                                | Access    |
| ------ | -------------------------------- | ------------------------------------------ | --------- |
| GET    | `/`                              | API server status                          | Public    |
| GET    | `/api/v1/health`                 | API health check                           | Public    |
| POST   | `/api/v1/auth/register`          | Register a new user                        | Public    |
| POST   | `/api/v1/auth/login`             | Authenticate an existing user              | Public    |
| GET    | `/api/v1/auth/me`                | Retrieve the authenticated user's profile  | Protected |
| POST   | `/api/v1/plans`                  | Create a weekly meal plan                  | Protected |
| GET    | `/api/v1/plans`                  | Retrieve personal meal plans               | Protected |
| GET    | `/api/v1/plans/:id`              | Retrieve a meal plan and its items         | Protected |
| PUT    | `/api/v1/plans/:id`              | Update a meal plan                         | Protected |
| DELETE | `/api/v1/plans/:id`              | Delete a meal plan                         | Protected |
| POST   | `/api/v1/plans/:id/items`        | Assign a recipe (integration pending)      | Protected |
| DELETE | `/api/v1/plans/:id/items`        | Remove a recipe assignment                 | Protected |
| GET    | `/api/v1/plans/:id/grocery-list` | Retrieve grocery list (generation pending) | Protected |
| PATCH  | `/api/v1/grocery-items/:id`      | Update grocery item purchase status        | Protected |

The two grocery endpoints are implemented on `feature/grocery-list` and are not yet merged into `main`. Recipe assignment currently returns `503 Service Unavailable` for valid requests to an owned plan until integration is complete.

### Successful Response

Status: `200 OK` (root and health check)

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

The API uses JWT access tokens for authentication and bcrypt for password hashing. Registration and login return user details and an access token. Protected endpoints require a valid Bearer token.

The following request bodies use fictional development test credentials. Do not reuse these credentials for real accounts.

### Register User

**POST** `/api/v1/auth/register`

Content-Type: `application/json`

Request body:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "TestPassword123!"
}
```

Validation requirements:

- Name: 2–100 characters, required.
- Email: valid email address, maximum 255 characters, required and unique.
- Password: minimum 8 characters and maximum 72 UTF-8 bytes, required.

Successful response: `201 Created`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "Test User",
      "email": "test@example.com",
      "created_at": "2026-12-06T12:00:00.000Z"
    },
    "token": "<access_token>"
  }
}
```

### Login User

**POST** `/api/v1/auth/login`

Content-Type: `application/json`

Request body:

```json
{
  "email": "test@example.com",
  "password": "TestPassword123!"
}
```

Successful response: `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Test User",
      "email": "test@example.com",
      "created_at": "2026-12-06T12:00:00.000Z"
    },
    "token": "<access_token>"
  }
}
```

### Get User Profile

**GET** `/api/v1/auth/me`

Required header:

```http
Authorization: Bearer <access_token>
```

Successful response: `200 OK`

```json
{
  "success": true,
  "message": "User profile retrieved successfully",
  "data": {
    "id": 1,
    "name": "Test User",
    "email": "test@example.com",
    "created_at": "2026-12-06T12:00:00.000Z"
  }
}
```

User IDs, timestamps and tokens in these examples are illustrative. Password hashes are not returned in authentication responses.

### Authentication Error Responses

| Status Code               | Description                                            |
| ------------------------- | ------------------------------------------------------ |
| 400 Bad Request           | Invalid or missing request data                        |
| 401 Unauthorized          | Invalid credentials, missing, invalid or expired token |
| 409 Conflict              | Email address already registered                       |
| 429 Too Many Requests     | Authentication rate limit exceeded                     |
| 500 Internal Server Error | Unexpected server error                                |

Example validation error (`400`):

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["\"name\" is required"]
}
```

Example invalid credentials response (`401`):

```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

Example duplicate registration response (`409`):

```json
{
  "success": false,
  "message": "Email is already registered"
}
```

## Weekly Meal Plan Management

All meal plan endpoints require `Authorization: Bearer <access_token>`. Users may only access their own plans.

### Create a Meal Plan

**POST** `/api/v1/plans`

Content-Type: `application/json`

```json
{
  "title": "My Weekly Meal Plan",
  "week_start_date": "2026-12-14"
}
```

Successful response: `201 Created`. The response includes the new plan in `data`, including its `id`.

### Retrieve, Update and Delete Meal Plans

- `GET /api/v1/plans` returns the authenticated user's plans (`200 OK`).
- `GET /api/v1/plans/:id` returns a plan and its `items` array (`200 OK`).
- `PUT /api/v1/plans/:id` updates the title and week start date (`200 OK`). Both fields are required.
- `DELETE /api/v1/plans/:id` deletes the plan (`200 OK`) and cascades deletion to dependent meal plan items and, where the grocery migration is applied, grocery items.

Example update body:

```json
{
  "title": "Updated Healthy Meal Plan",
  "week_start_date": "2026-12-21"
}
```

### Assign a Recipe

**POST** `/api/v1/plans/:id/items`

```json
{
  "recipe_id": 1,
  "day_of_week": "monday",
  "meal_type": "breakfast",
  "servings": 2
}
```

The route, request validation and ownership checks are implemented. Successful assignment (`201 Created`) is planned after recipe existence validation is integrated. Until then, a valid request to an owned plan returns `503 Service Unavailable`.

### Remove a Recipe Assignment

**DELETE** `/api/v1/plans/:id/items`

```json
{
  "item_id": 1
}
```

The removal operation is implemented and checks ownership. Expected success status: `200 OK`. Successful removal of a real recipe assignment remains to be tested after integration. A missing or inaccessible assignment returns `404 Not Found`.

### Meal Plan Validation

- Title: 2–150 characters.
- Week start date: valid calendar date in `YYYY-MM-DD` format, falling on Monday.
- Plan, recipe and item IDs: positive integers within PostgreSQL INTEGER range.
- Day of week: Monday through Sunday.
- Meal type: breakfast, lunch or dinner.
- Servings: integer from 1 to 100, defaulting to 1.
- Duplicate assignments of the same recipe to the same day and meal type are prevented by a database constraint. API-level duplicate handling remains pending integration.

## Grocery List Management

The grocery list foundation is implemented on `feature/grocery-list`. It supports ingredient processing, purchase status updates, validation and ownership checks.

### Retrieve a Grocery List

**GET** `/api/v1/plans/:id/grocery-list`

For an empty meal plan, the current implementation returns `200 OK`:

```json
{
  "success": true,
  "message": "Grocery list retrieved successfully",
  "data": {
    "meal_plan_id": 1,
    "total_items": 0,
    "bought_items": 0,
    "remaining_items": 0,
    "items": []
  }
}
```

For plans containing recipe assignments, generation currently returns `503 Service Unavailable` until recipe integration is completed. Persisted grocery items are not yet synchronized by this endpoint.

### Update Purchase Status

**PATCH** `/api/v1/grocery-items/:id`

Content-Type: `application/json`

```json
{
  "is_bought": true
}
```

Successful response: `200 OK`, with the updated item in `data`. Set `is_bought` to `false` to mark it as not purchased. Only actual JSON Boolean values are accepted.

### Ingredient Processing

- Normalize ingredient names by trimming whitespace, reducing repeated spaces and converting to lowercase.
- Normalize supported measurement unit aliases, such as grams to `g`.
- Aggregate matching ingredient names and units without incorrectly combining incompatible units.
- Preserve unknown quantities as `null`; do not invent measurements.
- Serving-based scaling and transactional database synchronization remain pending. The intended synchronization behavior is to retain purchase status for unchanged requirements and reset it when requirements change.

### Error Responses

| Status                    | Description                                            |
| ------------------------- | ------------------------------------------------------ |
| 400 Bad Request           | Invalid request body or identifier                     |
| 401 Unauthorized          | Missing, invalid or expired access token               |
| 404 Not Found             | Resource does not exist or belongs to another user     |
| 503 Service Unavailable   | Recipe-dependent functionality is awaiting integration |
| 500 Internal Server Error | Unexpected server error                                |

The current global error handler masks server-side error messages for status codes of 500 and above; clients should rely on the HTTP status for the temporary 503 responses.

## Database Design

### Implemented Table: users

| Column        | Data Type    | Constraints                 |
| ------------- | ------------ | --------------------------- |
| id            | INTEGER      | Identity, primary key       |
| name          | VARCHAR(100) | Not null                    |
| email         | VARCHAR(255) | Unique, not null            |
| password_hash | VARCHAR(255) | Not null                    |
| created_at    | TIMESTAMPTZ  | Not null, defaults to NOW() |

### Implemented Table: meal_plans

| Column          | Data Type    | Constraints                                        |
| --------------- | ------------ | -------------------------------------------------- |
| id              | INTEGER      | Identity, primary key                              |
| user_id         | INTEGER      | Not null, foreign key to users(id), cascade delete |
| title           | VARCHAR(150) | Not null                                           |
| week_start_date | DATE         | Not null                                           |
| created_at      | TIMESTAMPTZ  | Not null, defaults to NOW()                        |
| updated_at      | TIMESTAMPTZ  | Not null, defaults to NOW()                        |

### Implemented Table: meal_plan_items

| Column       | Data Type   | Constraints                                             |
| ------------ | ----------- | ------------------------------------------------------- |
| id           | INTEGER     | Identity, primary key                                   |
| meal_plan_id | INTEGER     | Not null, foreign key to meal_plans(id), cascade delete |
| recipe_id    | INTEGER     | Not null, positive external recipe ID                   |
| day_of_week  | VARCHAR(10) | Not null, valid weekday                                 |
| meal_type    | VARCHAR(20) | Not null, breakfast/lunch/dinner                        |
| servings     | INTEGER     | Not null, positive, defaults to 1                       |
| created_at   | TIMESTAMPTZ | Not null, defaults to NOW()                             |

A unique constraint covers meal_plan_id, recipe_id, day_of_week and meal_type. Recipe IDs refer to external recipes rather than a foreign key to the recipe cache.

### Implemented Table: grocery_items

| Column       | Data Type     | Constraints                                             |
| ------------ | ------------- | ------------------------------------------------------- |
| id           | INTEGER       | Identity, primary key                                   |
| meal_plan_id | INTEGER       | Not null, foreign key to meal_plans(id), cascade delete |
| ingredient   | TEXT          | Not null, non-empty after trimming                      |
| quantity     | NUMERIC(12,3) | Nullable; positive when known                           |
| unit         | VARCHAR(50)   | Nullable                                                |
| is_bought    | BOOLEAN       | Not null, defaults to false                             |
| created_at   | TIMESTAMPTZ   | Not null, defaults to NOW()                             |
| updated_at   | TIMESTAMPTZ   | Not null, defaults to NOW()                             |

Indexes support lookup by plan ID. A unique expression index prevents duplicate normalized ingredient names and units within the same plan.

### Database Table Status

| Table           | Purpose                                 | Status                        |
| --------------- | --------------------------------------- | ----------------------------- |
| users           | User accounts and password hashes       | Implemented, merged           |
| favorites       | Saved favourite recipes                 | Planned                       |
| meal_plans      | Weekly user meal plans                  | Implemented, merged           |
| meal_plan_items | Recipes assigned to days and meal types | Implemented, merged           |
| grocery_items   | Grocery ingredients and purchase status | Implemented on feature branch |
| recipe_cache    | Cached recipe and nutrition data        | Planned                       |

## API Testing

The Postman collection is maintained in:

```text
docs/meal-planner-api.postman_collection.json
```

Import the collection into Postman and ensure the local server is running on port 5001. The collection is being updated to include authentication, meal plan and grocery list requests. Grocery requests require the grocery feature branch until it is merged.

### JWT Token Management in Postman

The Login User request can automatically save the access token. Under **Scripts → Post-response**, use:

```javascript
pm.collectionVariables.unset("access_token");

if (pm.response.code === 200) {
  const response = pm.response.json();

  if (response.success && response.data?.token) {
    pm.collectionVariables.set("access_token", response.data.token);
  }
}
```

For protected requests, select Bearer Token under Authorization and enter `{{access_token}}` as the token value. Run Login User first.

Clear actual token values and remove secrets from saved responses, headers and collection variables before exporting the collection to GitHub.

### Meal Plan and Grocery Item Variables

Use collection variables `meal_plan_id` and `grocery_item_id` for requests that require an existing record. The Create Meal Plan request can save its ID under **Scripts → Post-response**:

```javascript
if (pm.response.code === 201) {
  const response = pm.response.json();
  if (response.success && response.data?.id) {
    pm.collectionVariables.set("meal_plan_id", String(response.data.id));
  }
}
```

Set `grocery_item_id` to an existing grocery item owned by the authenticated test user. Until automatic generation is implemented, a temporary item may be inserted into the local test database using an existing test plan. Do not seed production data for testing. Clear both IDs and the access token before exporting the collection, and remove real credentials from request bodies and saved responses.

### Manual Test Results

The following tests were reported as completed during local development:

| Test                         | Expected Result                | Status |
| ---------------------------- | ------------------------------ | ------ |
| Root endpoint                | 200 OK                         | Passed |
| Health check                 | 200 OK                         | Passed |
| Unknown route                | 404 Not Found                  | Passed |
| User registration            | 201 Created                    | Passed |
| User login                   | 200 OK                         | Passed |
| Profile with valid token     | 200 OK                         | Passed |
| Profile without token        | 401 Unauthorized               | Passed |
| Duplicate registration       | 409 Conflict                   | Passed |
| Invalid email                | 400 Bad Request                | Passed |
| Short password               | 400 Bad Request                | Passed |
| Missing required field       | 400 Bad Request                | Passed |
| Incorrect password           | 401 Unauthorized               | Passed |
| Unregistered email           | 401 Unauthorized               | Passed |
| Invalid JWT token            | 401 Unauthorized               | Passed |
| Expired JWT token            | 401 Unauthorized               | Passed |
| Password hashing             | bcrypt hash stored in database | Passed |
| Automatic token saving       | Token stored in Postman        | Passed |
| Authentication rate limiting | 429 Too Many Requests          | Passed |

### Meal Plan and Grocery List Test Results

The following local development checks were reported as completed:

| Test                                           | Expected Result        | Status |
| ---------------------------------------------- | ---------------------- | ------ |
| Create meal plan                               | 201 Created            | Passed |
| List and retrieve meal plans                   | 200 OK                 | Passed |
| Update meal plan                               | 200 OK                 | Passed |
| Delete meal plan                               | 200 OK                 | Passed |
| Retrieve deleted meal plan                     | 404 Not Found          | Passed |
| Invalid date, missing title or invalid plan ID | 400 Bad Request        | Passed |
| Nonexistent meal plan                          | 404 Not Found          | Passed |
| Meal plans without token                       | 401 Unauthorized       | Passed |
| Cross-user plan retrieval, update and deletion | 404 Not Found          | Passed |
| Empty grocery list retrieval                   | 200 OK                 | Passed |
| Mark grocery item as bought/not bought         | 200 OK                 | Passed |
| Grocery purchase status persistence            | Database value updated | Passed |
| Invalid grocery item ID or purchase status     | 400 Bad Request        | Passed |
| Nonexistent grocery item or plan               | 404 Not Found          | Passed |
| Grocery endpoints without token                | 401 Unauthorized       | Passed |
| Cross-user grocery retrieval and update        | 404 Not Found          | Passed |
| Cascade deletion of grocery items              | Dependent rows removed | Passed |
| Update deleted grocery item                    | 404 Not Found          | Passed |

Purchase status tests used a temporary manually inserted grocery item, which was removed through cascade deletion. These tests do not establish that automatic grocery generation works.

### Automated Tests

Run the Node.js built-in test runner:

```bash
npm test
```

The `tests/ingredient.test.js` file contains 13 tests covering normalization, parsing, aggregation, known and unknown quantities, different units and invalid input. Initial test execution was reported completed; rerun the suite before submitting the pull request.

Full recipe assignment, grocery generation, quantity scaling, duplicate assignment handling and wider integration testing remain outstanding.

## Security

### Implemented Security Measures

- Password hashing using bcrypt with a cost factor of 12.
- JWT authentication using HS256 and a configurable token lifetime (24 hours by default).
- Protected route middleware that verifies tokens and retrieves the associated user.
- Input validation and email normalization using Joi.
- Unique email constraint in PostgreSQL.
- Parameterized SQL queries.
- Shared registration and login rate limit of 20 requests per IP within 15 minutes.
- Secure environment variable management.
- Security headers using Helmet.
- JSON request body size limit of 100 KB.
- Consistent API error handling.
- Password hashes excluded from API responses.
- Meal plan and grocery item ownership checks using authenticated user IDs.
- Meal plan and grocery request body and URL parameter validation.
- Foreign key constraints, uniqueness checks and cascade deletion for dependent records.

### Planned Security Measures

- Resource ownership checks for favourites and final recipe assignment integration testing.
- Rate limiting for recipe search endpoints.
- External API caching and failure handling.
- Comprehensive security and integration testing.

The current setup is intended for local development. Production deployment will require additional configuration, including HTTPS, appropriate CORS restrictions, a limited-privilege database account and a shared rate-limit store if multiple server instances are used.

## Development Roadmap

- [x] Project initialization and configuration
- [x] PostgreSQL database connection
- [x] Express server configuration
- [x] Initial API endpoint testing
- [x] User database schema
- [x] Authentication and authorization implementation
- [x] Authentication input validation
- [x] Authentication rate limiting
- [x] Manual authentication endpoint testing
- [x] Authentication pull request and merge into main
- [ ] Recipe API integration
- [ ] Favourite recipe management
- [x] Weekly meal plan CRUD, validation and ownership testing
- [x] Merge core meal plan management into main
- [ ] Complete recipe assignment integration and testing
- [ ] Nutrition API integration
- [x] Grocery list database, ingredient utilities and purchase status management
- [x] Grocery validation, ownership and cascade deletion testing
- [ ] Automatic grocery list generation, serving scaling and synchronization
- [ ] Final grocery integration testing and merge
- [ ] External API caching
- [ ] Comprehensive testing and security
- [ ] Final API documentation

## Git Workflow

The `main` branch is the integration branch. Features are developed on separate branches created from the updated `main`, tested and merged through reviewed pull requests. The core meal plan implementation is already merged, but recipe assignment remains behind a temporary integration guard. Incomplete features should remain in draft pull requests until their dependencies and tests are complete.

No `dev` branch is required.

### Feature Branches

| Branch                                 | Responsibility                                     |
| -------------------------------------- | -------------------------------------------------- |
| `main`                                 | Stable integrated code                             |
| `feature/project-setup`                | Initial backend and database configuration         |
| `feature/authentication`               | Registration, login and JWT authentication         |
| `feature/recipes`                      | Recipe discovery, search, filtering and caching    |
| `feature/favorites`                    | Favourite recipe management                        |
| `feature/meal-plans`                   | Core weekly meal plan management (merged)          |
| `feature/meal-plan-recipe-integration` | Complete recipe assignment and removal integration |
| `feature/nutrition`                    | Nutrition integration and calculations             |
| `feature/grocery-list`                 | Grocery list generation and purchase status        |
| `feature/testing-security`             | Comprehensive testing and security improvements    |
| `docs/api-documentation`               | Final API documentation                            |

Create feature branches as needed. Before resuming the existing meal plan integration branch, merge the updated `origin/main` containing the recipe service. After completing and merging meal plan integration, update `feature/grocery-list` from `origin/main` and finish grocery generation. Review conflicts in shared files, particularly README, app.js and the Postman collection.

## Project Status

The project is under active development.

| Phase                                 | Responsibility | Status                                                                   |
| ------------------------------------- | -------------- | ------------------------------------------------------------------------ |
| 1. Project initialization             | Developer 1    | Completed and merged                                                     |
| 2. Authentication and authorization   | Developer 1    | Completed and merged                                                     |
| 3. Recipes and favourites             | Developer 2    | Recipe service not yet available on remote main                          |
| 4. Weekly meal plan management        | Developer 1    | Core CRUD merged; recipe integration pending                             |
| 5. Nutrition integration              | Developer 2    | Pending confirmation                                                     |
| 6. Grocery list generation            | Developer 1    | Foundation implemented and locally tested; integration and merge pending |
| 7. Comprehensive testing and security | Developer 2    | Pending                                                                  |
| 8. Documentation and delivery         | Developer 2    | Pending                                                                  |

### Outstanding Integration Work

1. Agree and implement the shared recipe service contract (`getRecipeById(recipeId)`), including missing recipes and upstream failures.
2. Complete recipe assignment validation, insertion, duplicate handling, removal and ownership testing on `feature/meal-plan-recipe-integration`.
3. Complete automatic grocery generation using recipe ingredients, serving-based scaling when quantities are known, aggregation and database synchronization on `feature/grocery-list`.
4. Run end-to-end tests, update the Postman collection and documentation, and submit reviewed pull requests.
5. Complete nutrition integration and final project-wide testing and delivery.

The recipe provider may return ingredient names without exact quantities. Unknown measurements must remain unknown rather than being estimated without supporting data.
