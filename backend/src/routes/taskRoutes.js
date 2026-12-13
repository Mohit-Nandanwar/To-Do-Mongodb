const express = require('express');
const controller = require('../controllers/taskController');
const AppError = require('../utils/AppError');
const router = express.Router();
const validId = (req, _res, next) => {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) return next(new AppError('Invalid task ID', 400));
  next();
};
router.route('/').get(controller.getTasks).post(controller.createTask);
router.patch('/:id/status', validId, controller.updateTaskStatus);
router.route('/:id').get(validId, controller.getTaskById).put(validId, controller.updateTask).patch(validId, controller.updateTask).delete(validId, controller.deleteTask);
module.exports = router;
