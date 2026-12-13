const { Task } = require('../models/Task');
const AppError = require('../utils/AppError');

/**
 * Build a MongoDB filter object from query parameters.
 * @param {object} query
 * @returns {object}
 */
function buildTaskFilter({ search, status, priority } = {}) {
  const filter = {};

  if (status === 'completed') {
    filter.completed = true;
  } else if (status === 'pending') {
    filter.completed = false;
  }

  if (priority && priority !== 'all') {
    filter.priority = priority;
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  return filter;
}

/**
 * Retrieve all tasks matching optional search, status, and priority filters.
 */
async function getAllTasks(query = {}) {
  const filter = buildTaskFilter(query);
  const tasks = await Task.find(filter).sort({ completed: 1, createdAt: -1 });
  return tasks;
}

/**
 * Retrieve a single task by ID.
 */
async function getTaskById(id) {
  const task = await Task.findById(id);
  if (!task) {
    throw new AppError('Task not found', 404);
  }
  return task;
}

/**
 * Create a new task.
 */
async function createTask(payload) {
  const task = await Task.create({
    title: payload.title,
    description: payload.description ?? '',
    completed: Boolean(payload.completed),
    priority: payload.priority ?? 'medium',
    dueDate: payload.dueDate || null,
  });
  return task;
}

/**
 * Update task details by ID.
 */
async function updateTask(id, payload) {
  const allowedFields = ['title', 'description', 'completed', 'priority', 'dueDate'];
  const updates = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(payload, field)) {
      updates[field] = field === 'dueDate' && payload[field] === '' ? null : payload[field];
    }
  }

  const task = await Task.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });

  if (!task) {
    throw new AppError('Task not found', 404);
  }
  return task;
}

/**
 * Update only the completion status of a task.
 */
async function updateTaskStatus(id, completed) {
  const task = await Task.findByIdAndUpdate(
    id,
    { completed },
    { new: true, runValidators: true }
  );

  if (!task) {
    throw new AppError('Task not found', 404);
  }
  return task;
}

/**
 * Delete a task by ID.
 */
async function deleteTask(id) {
  const task = await Task.findByIdAndDelete(id);
  if (!task) {
    throw new AppError('Task not found', 404);
  }
  return task;
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
