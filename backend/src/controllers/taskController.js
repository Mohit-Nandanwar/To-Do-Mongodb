const taskService = require('../services/taskService');
const AppError = require('../utils/AppError');

/**
 * Wrap async route handlers to forward errors to Express error middleware.
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

const getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority } = req.query;
  if (status && !['all', 'pending', 'completed'].includes(status)) throw new AppError('Status must be all, pending, or completed', 400);
  if (priority && !['all', 'low', 'medium', 'high'].includes(priority)) throw new AppError('Priority must be all, low, medium, or high', 400);
  const tasks = await taskService.getAllTasks({ search, status, priority });
  res.status(200).json({ success: true, count: tasks.length, data: tasks });
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id);
  res.status(200).json({ success: true, data: task });
});

const createTask = asyncHandler(async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) throw new AppError('Request body must be a JSON object', 400);
  const task = await taskService.createTask(req.body);
  res.status(201).json({ success: true, message: 'Task created successfully', data: task });
});

const updateTask = asyncHandler(async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) throw new AppError('Request body must be a JSON object', 400);
  const task = await taskService.updateTask(req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Task updated successfully', data: task });
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  if (typeof req.body?.completed !== 'boolean') throw new AppError('completed must be a boolean', 400);
  const task = await taskService.updateTaskStatus(req.params.id, req.body.completed);
  res.status(200).json({ success: true, message: 'Task status updated successfully', data: task });
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await taskService.deleteTask(req.params.id);
  res.status(200).json({ success: true, message: 'Task deleted successfully', data: task });
});

module.exports = { getTasks, getTaskById, createTask, updateTask, updateTaskStatus, deleteTask };
