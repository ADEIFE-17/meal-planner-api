const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

//Global middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(morgan('dev'));

//Root route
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

//Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

//Global error handler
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
