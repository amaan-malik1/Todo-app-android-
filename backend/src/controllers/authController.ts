/**
 * Auth Controller — TypeScript
 * -----------------------------
 * Handles user registration, login, and profile retrieval.
 *
 * ENDPOINTS:
 *   POST /api/auth/register — Create a new user account
 *   POST /api/auth/login    — Authenticate and get JWT token
 *   GET  /api/auth/me       — Get current logged-in user info
 */

import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';

/**
 * Helper: Generate a JWT token for a user
 */
const generateToken = (userId: string): string => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET as string,
        { expiresIn: (process.env.JWT_EXPIRES_IN as string) || '7d' },
    );
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, email, password } = req.body;

        // Validation
        if (!name || !email || !password) {
            res.status(400).json({
                success: false,
                message: 'Please provide name, email, and password',
            });
            return;
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            res.status(400).json({
                success: false,
                message: 'A user with this email already exists',
            });
            return;
        }

        // Create user — password hashed by pre-save hook
        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password,
        });

        // Generate JWT
        const token = generateToken(user._id as string);

        res.status(201).json({
            success: true,
            message: 'Account created successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
            token,
        });
    } catch (error: any) {
        console.error('Register error:', error);

        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(
                (err: any) => err.message,
            );
            res.status(400).json({ success: false, message: messages.join(', ') });
            return;
        }

        // Handle duplicate key (email)
        if (error.code === 11000) {
            res.status(400).json({
                success: false,
                message: 'A user with this email already exists',
            });
            return;
        }

        res.status(500).json({
            success: false,
            message: 'Server error during registration',
        });
    }
};

/**
 * @desc    Login user & get JWT token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            res.status(400).json({
                success: false,
                message: 'Please provide email and password',
            });
            return;
        }

        // Find user — explicitly include password field
        const user = await User.findOne({ email: email.toLowerCase() }).select(
            '+password',
        );

        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
            return;
        }

        // Compare passwords using the instance method
        const isPasswordMatch = await user.comparePassword(password);

        if (!isPasswordMatch) {
            res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
            return;
        }

        const token = generateToken(user._id as string);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
            token,
        });
    } catch (error: any) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login',
        });
    }
};

/**
 * @desc    Get current logged-in user
 * @route   GET /api/auth/me
 * @access  Private (requires JWT)
 */
export const getMe = async (req: Request, res: Response): Promise<void> => {
    try {
        res.status(200).json({
            success: true,
            user: {
                id: req.user!._id,
                name: req.user!.name,
                email: req.user!.email,
            },
        });
    } catch (error: any) {
        console.error('GetMe error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
