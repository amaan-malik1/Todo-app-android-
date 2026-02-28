/**
 * Task Routes — TypeScript
 * -------------------------
 * All routes are protected by authMiddleware (JWT required).
 * router.use(authMiddleware) applies it to every route below.
 */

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

// GET /api/tasks — Get all tasks (supports ?search, ?category, ?sort)
router.get('/', getTasks);

// POST /api/tasks — Create a new task
router.post('/', createTask);

// PUT /api/tasks/:id — Update a task
router.put('/:id', updateTask);

// DELETE /api/tasks/:id — Delete a task
router.delete('/:id', deleteTask);

// PATCH /api/tasks/:id/toggle — Toggle completion
router.patch('/:id/toggle', toggleTaskComplete);

export default router;
