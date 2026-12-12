# Meal Planner API

## Project Overview

The Meal Planner API is a backend RESTful application designed to allow users to discover recipes, create weekly meal plans, track nutritional information and automatically generate grocery lists.

This project is developed as a standalone backend capstone project using Node.js, Express.js and PostgreSQL. User authentication is implemented, while the remaining meal planning features are under development.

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
- Postman
- Git and GitHub

## External APIs

- DummyJSON Recipes API — planned recipe catalogue integration.
- Nutrition API — provider to be confirmed.

## Project Structure

```text
meal-planner-api/
├── database/
│   └── schema.sql
├── docs/
│   └── meal-planner-api.postman_collection.json
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── auth.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   └── validate.middleware.js
│   ├── models/
│   │   └── user.model.js
│   ├── routes/
│   │   └── auth.routes.js
│   ├── services/
│   │   └── auth.service.js
│   ├── utils/
│   │   └── jwt.js
│   ├── validators/
│   │   └── auth.validator.js
│   ├── app.js
│   └── server.js
├── tests/                         # Reserved for automated tests
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Prerequisites

Before running this project, ensure the following are installed:

- Node.js and npm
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

The current schema creates the `users` table. Additional tables will be introduced as their features are implemented.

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

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/` | API server status | Public |
| GET | `/api/v1/health` | API health check | Public |
| POST | `/api/v1/auth/register` | Register a new user | Public |
| POST | `/api/v1/auth/login` | Authenticate an existing user | Public |
| GET | `/api/v1/auth/me` | Retrieve the authenticated user's profile | Protected |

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

| Status Code | Description |
|-------------|-------------|
| 400 Bad Request | Invalid or missing request data |
| 401 Unauthorized | Invalid credentials, missing, invalid or expired token |
| 409 Conflict | Email address already registered |
| 429 Too Many Requests | Authentication rate limit exceeded |
| 500 Internal Server Error | Unexpected server error |

Example validation error (`400`):

```json
{
    "success": false,
    "message": "Validation failed",
    "errors": [
        "\"name\" is required"
    ]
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

## Database Design

### Implemented Table: users

| Column | Data Type | Constraints |
|--------|-----------|-------------|
| id | INTEGER | Identity, primary key |
| name | VARCHAR(100) | Not null |
| email | VARCHAR(255) | Unique, not null |
| password_hash | VARCHAR(255) | Not null |
| created_at | TIMESTAMPTZ | Not null, defaults to NOW() |

### Planned Database Tables

| Table | Purpose | Status |
|-------|---------|--------|
| users | User accounts and password hashes | Implemented |
| favorites | Saved favourite recipes | Planned |
| meal_plans | Weekly user meal plans | Planned |
| meal_plan_items | Recipes assigned to days and meal types | Planned |
| grocery_items | Grocery ingredients and purchase status | Planned |
| recipe_cache | Cached recipe and nutrition data | Planned |

## API Testing

The Postman collection is maintained in:

```text
docs/meal-planner-api.postman_collection.json
```

Import the collection into Postman and ensure the local server is running on port 5001. The authentication requests should be included in the updated collection before the authentication branch is merged.

### JWT Token Management in Postman

The Login User request can automatically save the access token. Under **Scripts → Post-response**, use:

```javascript
pm.collectionVariables.unset('access_token');

if (pm.response.code === 200) {
    const response = pm.response.json();

    if (response.success && response.data?.token) {
        pm.collectionVariables.set(
            'access_token',
            response.data.token
        );
    }
}
```

For protected requests, select Bearer Token under Authorization and enter `{{access_token}}` as the token value. Run Login User first.

Clear actual token values and remove secrets from saved responses, headers and collection variables before exporting the collection to GitHub.

### Manual Test Results

The following tests were reported as completed during local development:

| Test | Expected Result | Status |
|------|-----------------|--------|
| Root endpoint | 200 OK | Passed |
| Health check | 200 OK | Passed |
| Unknown route | 404 Not Found | Passed |
| User registration | 201 Created | Passed |
| User login | 200 OK | Passed |
| Profile with valid token | 200 OK | Passed |
| Profile without token | 401 Unauthorized | Passed |
| Duplicate registration | 409 Conflict | Passed |
| Invalid email | 400 Bad Request | Passed |
| Short password | 400 Bad Request | Passed |
| Missing required field | 400 Bad Request | Passed |
| Incorrect password | 401 Unauthorized | Passed |
| Unregistered email | 401 Unauthorized | Passed |
| Invalid JWT token | 401 Unauthorized | Passed |
| Expired JWT token | 401 Unauthorized | Passed |
| Password hashing | bcrypt hash stored in database | Passed |
| Automatic token saving | Token stored in Postman | Passed |
| Authentication rate limiting | 429 Too Many Requests | Passed |

Automated tests and wider integration testing remain planned.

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

### Planned Security Measures

- Resource ownership checks for meal plans, favourites and grocery items.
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
- [ ] Authentication pull request and merge into main
- [ ] Recipe API integration
- [ ] Favourite recipe management
- [ ] Weekly meal plan management
- [ ] Nutrition API integration
- [ ] Grocery list generation
- [ ] External API caching
- [ ] Comprehensive testing and security
- [ ] Final API documentation

## Git Workflow

The `main` branch contains completed, reviewed and integrated features. Each new feature is developed in a separate branch created from the updated `main`, tested and merged directly into `main` through a pull request.

No `dev` branch is required.

### Feature Branches

| Branch | Responsibility |
|--------|----------------|
| `main` | Stable integrated code |
| `feature/project-setup` | Initial backend and database configuration |
| `feature/authentication` | Registration, login and JWT authentication |
| `feature/recipes` | Recipe discovery, search, filtering and caching |
| `feature/favorites` | Favourite recipe management |
| `feature/meal-plans` | Weekly meal plan management |
| `feature/nutrition` | Nutrition integration and calculations |
| `feature/grocery-list` | Grocery list generation and purchase status |
| `feature/testing-security` | Comprehensive testing and security improvements |
| `docs/api-documentation` | Final API documentation |

Create a feature branch when its development phase begins rather than creating all branches in advance.

## Project Status

Currently under development.

- Phase 1: Project initialization and database configuration — completed.
- Phase 2: Authentication and authorization — implemented and manually tested; documentation and integration into `main` are being finalized.
- Phase 3: Recipe API integration and favourite recipe management — next.

Remaining phases include meal planning, nutrition calculations, grocery list generation, comprehensive testing and final documentation.

---

## Developer 2 section: recipes, favourites and nutrition

### Environment variables I added

| Variable | Description |
|---|---|
| RECIPE_API_URL | Recipe provider (default https://dummyjson.com) |
| NUTRITION_API_URL | USDA search URL |
| NUTRITION_API_KEY | Free key from https://fdc.nal.usda.gov |

### SQL scripts (run in number order)

1. sql/003_recipes_favorites.sql
2. sql/004_nutrition_cache.sql

### My folder structure

```
src/
  services/    recipe.service.js, usda.service.js, nutrition.service.js
  controllers/ recipe, favorite, nutrition, ingredientNutrition
  routes/      recipe, favorite, nutrition, ingredientNutrition
  validators/  recipe.validator.js, nutrition.validator.js
  middleware/  validateRequest.middleware.js, rateLimit.middleware.js
tests/         security-checks.ps1
docs/          API.md
```

### Nutrition and macros

- Calories come from DummyJSON caloriesPerServing x servings, totalled per meal, day and week.
- Protein, fat and carbs are available per 100 g for one ingredient, from USDA FoodData Central.
- There are no recipe or plan macro totals, because DummyJSON ingredients have no quantities, and nothing is invented. Missing data is null.
- If DummyJSON or USDA is down, the API returns 502 and keeps running.
