/**
 * Custom Type Definitions
 * -----------------------
 * Extends Express's Request interface to include our custom user property.
 *
 * CONCEPT: Declaration Merging
 * TypeScript lets you "extend" existing types. Here we tell TypeScript:
 * "Hey, every Express Request can also have a `user` property."
 * Without this, TypeScript would complain when we do req.user in controllers.
 */

import { Document } from 'mongoose';

// Interface for the User document (matches User model)
export interface IUser extends Document {
    _id: string;
    name: string;
    email: string;
    password: string;
    comparePassword(candidatePassword: string): Promise<boolean>;
    createdAt: Date;
    updatedAt: Date;
}

// Interface for the Task document (matches Task model)
export interface ITask extends Document {
    _id: string;
    user: string;
    title: string;
    description: string;
    deadline: Date;
    priority: 'low' | 'medium' | 'high';
    isCompleted: boolean;
    category: string;
    createdAt: Date;
    updatedAt: Date;
}

// Extend Express Request to include our user type
declare global {
    namespace Express {
        interface Request {
            user?: IUser;
        }
    }
}
