/**
 * User Model (Mongoose Schema) — TypeScript
 * -------------------------------------------
 * Defines the structure of a User document in MongoDB.
 *
 * Fields:
 *   - name: User's full name (required)
 *   - email: User's email (required, unique, lowercase)
 *   - password: Hashed password (required, min 6 chars)
 *
 * SECURITY: Passwords are NEVER stored as plain text.
 * We use bcryptjs to hash them with a salt of 10 rounds.
 *
 * CONCEPT: Pre-save Middleware
 * Mongoose middleware runs code before/after certain operations.
 * We hash the password before every save() call.
 */

import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser } from '../types';

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            minlength: [2, 'Name must be at least 2 characters'],
            maxlength: [50, 'Name cannot exceed 50 characters'],
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                'Please enter a valid email address',
            ],
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false, // Don't include password in queries by default
        },
    },
    {
        timestamps: true, // Auto createdAt & updatedAt
    },
);

/**
 * Pre-save Middleware — hashes password before saving
 * Only runs when password field is modified (not on every save)
 */
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

/**
 * Instance Method — compares plain text password with stored hash
 * Used during login to verify the user's password
 */
userSchema.methods.comparePassword = async function (
    candidatePassword: string,
): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model<IUser>('User', userSchema);

export default User;
