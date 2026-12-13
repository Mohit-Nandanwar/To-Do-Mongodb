const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/taskRoutes');
const AppError = require('./utils/AppError');

const app = express();
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => res.json({ success: true, message: 'To-Do API is running' }));
app.use('/api/tasks', taskRoutes);
app.use((_req, _res, next) => next(new AppError('Route not found', 404)));
app.use((error, _req, res, _next) => {
  let status = error.statusCode || 500;
  let message = error.message || 'Internal server error';
  if (error.name === 'ValidationError') { status = 400; message = Object.values(error.errors).map((item) => item.message).join(', '); }
  if (error.name === 'CastError') { status = 400; message = 'Invalid task ID'; }
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) { status = 400; message = 'Request body contains invalid JSON'; }
  res.status(status).json({ success: false, message, ...(error.details ? { details: error.details } : {}) });
});

module.exports = app;
