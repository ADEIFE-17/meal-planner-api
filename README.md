# Meal Planner API

## Project Overview

The Meal Planner API is a backend RESTful application that allows
users to discover recipes, create weekly meal plans, track
nutritional information and automatically generate grocery lists.

This project is developed as a standalone backend capstone project
using Node.js, Express.js and PostgreSQL.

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
- PostgreSQL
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

- DummyJSON Recipes API
- Nutrition API (to be confirmed)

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
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   ├── app.js
│   └── server.js
├── tests/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Prerequisites

Before running this project, ensure the following are installed:

- Node.js
- npm
- PostgreSQL
- Git
- Postman (optional, for API testing)

## Installation and Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd meal-planner-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the PostgreSQL database

Using pgAdmin or PostgreSQL, create a database named:

```sql
CREATE DATABASE meal_planner_db;
```

Database tables will be introduced through SQL scripts as
the relevant features are implemented.

### 4. Configure environment variables

Create a `.env` file using `.env.example` as a template.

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

Provide your local database password and a secure JWT secret.

Never commit actual environment credentials to GitHub.

### 5. Start the development server

```bash
npm run dev
```

To start the server without Nodemon:

```bash
npm start
```

## Base URL

```text
http://localhost:5001
```

Versioned API endpoints use the following prefix:

```text
/api/v1
```

## Available API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | API welcome and server status |
| GET | /api/v1/health | API health check |

### Successful Response

Status: 200 OK

```json
{
    "success": true,
    "message": "Meal Planner API is running!"
}
```

### Invalid Route Response

Status: 404 Not Found

```json
{
    "success": false,
    "message": "Route not found"
}
```

## API Testing

The Postman collection is available in the docs directory:

```text
docs/meal-planner-api.postman_collection.json
```

Import the collection into Postman to test the available
API endpoints.

## Planned Database Tables

- users
- favorites
- meal_plans
- meal_plan_items
- grocery_items
- recipe_cache

## Security

The project will implement:

- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes and resource ownership checks.
- Input validation using Joi.
- Parameterized SQL queries.
- Request rate limiting.
- Secure environment variable management.
- Security headers using Helmet.
- Consistent error handling.

## Development Roadmap

- [x] Project initialization and configuration
- [x] PostgreSQL database connection
- [x] Express server configuration
- [x] Initial API endpoint testing
- [ ] Authentication and authorization
- [ ] Recipe API integration
- [ ] Favourite recipe management
- [ ] Weekly meal plan management
- [ ] Nutrition API integration
- [ ] Grocery list generation
- [ ] External API caching
- [ ] Comprehensive testing and security
- [ ] Final API documentation

## Git Workflow

The main branch contains completed and tested features.

Each new feature is developed in a separate feature branch,
tested and merged directly into main through a pull request.

## Project Status

Currently under development.

Phase 1: Project initialization and database configuration.