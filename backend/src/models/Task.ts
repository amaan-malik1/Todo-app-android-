/**
 * Task Model (Mongoose Schema) — TypeScript
 * -------------------------------------------
 * Defines the structure of a Task document in MongoDB.
 *
 * CONCEPT: References & Population
 * The 'user' field stores an ObjectId referencing the User collection.
 * When querying, .populate('user') replaces the ID with the full user object.
 *
 * CONCEPT: Compound Indexes
 * Indexes on { user, isCompleted } and { user, deadline } speed up
 * filtered queries since we always filter by user ID.
 */

import mongoose, { Schema } from 'mongoose';
import { ITask } from '../types';

const taskSchema = new Schema<ITask>(
    {
        // Reference to the owning user
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        title: {
            type: String,
            required: [true, 'Task title is required'],
            trim: true,
            maxlength: [200, 'Title cannot exceed 200 characters'],
        },
        description: {
            type: String,
            trim: true,
            maxlength: [1000, 'Description cannot exceed 1000 characters'],
            default: '',
        },
        deadline: {
            type: Date,
            required: [true, 'Deadline is required'],
        },
        // Enum restricts to only these 3 values
        priority: {
            type: String,
            enum: {
                values: ['low', 'medium', 'high'],
                message: 'Priority must be low, medium, or high',
            },
            default: 'medium',
        },
        isCompleted: {
            type: Boolean,
            default: false,
        },
        category: {
            type: String,
            trim: true,
            default: 'Personal',
            enum: {
                values: [
                    'Work',
                    'Personal',
                    'Shopping',
                    'Health',
                    'Study',
                    'Goals',
                    'Home',
                    'Other',
                ],
                message: 'Invalid category',
            },
        },
    },
    {
        timestamps: true,
    },
);

// Compound indexes for faster filtered queries
taskSchema.index({ user: 1, isCompleted: 1 });
taskSchema.index({ user: 1, deadline: 1 });
taskSchema.index({ user: 1, priority: 1 });

const Task = mongoose.model<ITask>('Task', taskSchema);

export default Task;
