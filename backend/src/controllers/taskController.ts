/**
 * Task Controller — TypeScript
 * -----------------------------
 * Handles all CRUD operations for tasks.
 * Every operation is scoped to the logged-in user via req.user._id.
 *
 * ENDPOINTS:
 *   GET    /api/tasks           — Get all tasks (with filter/search/sort)
 *   POST   /api/tasks           — Create a new task
 *   PUT    /api/tasks/:id       — Update a task
 *   DELETE /api/tasks/:id       — Delete a task
 *   PATCH  /api/tasks/:id/toggle — Toggle completion status
 */

import { Request, Response } from 'express';
import Task from '../models/Task';

// Type for query filters
interface TaskFilter {
    user: string;
    category?: string;
    priority?: string;
    isCompleted?: boolean;
    $or?: Array<{ [key: string]: { $regex: string; $options: string } }>;
}

/**
 * @desc    Get all tasks for the current user
 * @route   GET /api/tasks
 * @access  Private
 *
 * Query params: ?category=Work&priority=high&isCompleted=true&search=keyword&sort=deadline
 */
export const getTasks = async (req: Request, res: Response): Promise<void> => {
    try {
        const filter: TaskFilter = { user: req.user!._id as string };

        // Optional filters
        if (req.query.category) {
            filter.category = req.query.category as string;
        }
        if (req.query.priority) {
            filter.priority = req.query.priority as string;
        }
        if (req.query.isCompleted !== undefined) {
            filter.isCompleted = req.query.isCompleted === 'true';
        }

        // Search in title and description
        if (req.query.search) {
            const searchTerm = req.query.search as string;
            filter.$or = [
                { title: { $regex: searchTerm, $options: 'i' } },
                { description: { $regex: searchTerm, $options: 'i' } },
            ];
        }

        // Sort options
        let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
        const sortParam = req.query.sort as string | undefined;

        if (sortParam === 'deadline') {
            sortOption = { deadline: 1 };
        } else if (sortParam === 'priority') {
            sortOption = { priority: -1, deadline: 1 };
        } else if (sortParam === 'oldest') {
            sortOption = { createdAt: 1 };
        }

        const tasks = await Task.find(filter).sort(sortOption);

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks,
        });
    } catch (error: any) {
        console.error('GetTasks error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching tasks',
        });
    }
};

/**
 * @desc    Create a new task
 * @route   POST /api/tasks
 * @access  Private
 */
export const createTask = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const { title, description, deadline, priority, category } = req.body;

        if (!title) {
            res.status(400).json({
                success: false,
                message: 'Task title is required',
            });
            return;
        }

        if (!deadline) {
            res.status(400).json({
                success: false,
                message: 'Task deadline is required',
            });
            return;
        }

        const task = await Task.create({
            user: req.user!._id,
            title,
            description: description || '',
            deadline: new Date(deadline),
            priority: priority || 'medium',
            category: category || 'Personal',
        });

        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            task,
        });
    } catch (error: any) {
        console.error('CreateTask error:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(
                (err: any) => err.message,
            );
            res.status(400).json({ success: false, message: messages.join(', ') });
            return;
        }

        res.status(500).json({
            success: false,
            message: 'Server error while creating task',
        });
    }
};

/**
 * @desc    Update a task
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
export const updateTask = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        let task = await Task.findById(req.params.id);

        if (!task) {
            res.status(404).json({ success: false, message: 'Task not found' });
            return;
        }

        // Security: ensure task belongs to logged-in user
        if (task.user.toString() !== req.user!._id.toString()) {
            res.status(403).json({
                success: false,
                message: 'Not authorized to update this task',
            });
            return;
        }

        task = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            task,
        });
    } catch (error: any) {
        console.error('UpdateTask error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating task',
        });
    }
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
export const deleteTask = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            res.status(404).json({ success: false, message: 'Task not found' });
            return;
        }

        if (task.user.toString() !== req.user!._id.toString()) {
            res.status(403).json({
                success: false,
                message: 'Not authorized to delete this task',
            });
            return;
        }

        await Task.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Task deleted successfully',
        });
    } catch (error: any) {
        console.error('DeleteTask error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting task',
        });
    }
};

/**
 * @desc    Toggle task completion status
 * @route   PATCH /api/tasks/:id/toggle
 * @access  Private
 */
export const toggleTaskComplete = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            res.status(404).json({ success: false, message: 'Task not found' });
            return;
        }

        if (task.user.toString() !== req.user!._id.toString()) {
            res.status(403).json({
                success: false,
                message: 'Not authorized to modify this task',
            });
            return;
        }

        task.isCompleted = !task.isCompleted;
        await task.save();

        res.status(200).json({
            success: true,
            message: `Task marked as ${task.isCompleted ? 'completed' : 'pending'}`,
            task,
        });
    } catch (error: any) {
        console.error('ToggleTask error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while toggling task',
        });
    }
};
