import { Router } from 'express';
import {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
} from '../controllers/taskController';
import authMiddleware from '../middleware/authMiddleware';

const router = Router();

// All task routes require authentication
router.use(authMiddleware);

// Get all tasks (supports ?search, ?category, ?sort)
router.get('/', getTasks);

// create a new task
router.post('/', createTask);

// Update a task
router.put('/:id', updateTask);

// Delete a task
router.delete('/:id', deleteTask);

// Toggle completion
router.patch('/:id/toggle', toggleTaskComplete);

export default router;
