/**
 * Server Entry Point — TypeScript
 * ---------------------------------
 * Boots up the Express server:
 * 1. Load .env environment variables
 * 2. Connect to MongoDB
 * 3. Set up Express middleware (CORS, JSON parser)
 * 4. Mount route files
 * 5. Start listening
 *
 * CONCEPT: Express Middleware Pipeline
 * Middleware runs in order for every request:
 *   cors()         → Allows cross-origin requests from React Native
 *   express.json() → Parses JSON bodies automatically
 *   routes         → Handles endpoint logic
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';
import taskRoutes from './routes/taskRoutes';

// Load environment variables from .env file
dotenv.config();

// Create Express app
const app = express();

// ============================================
// MIDDLEWARE
// ============================================

// Enable CORS — allows React Native app to make requests
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded data
app.use(express.urlencoded({ extended: true }));

// ============================================
// API ROUTES
// ============================================

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Health check / API docs endpoint
app.get('/', (_req: Request, res: Response) => {
    res.json({
        success: true,
        message: '🚀 TaskFlow API is running!',
        version: '1.0.0',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login',
                me: 'GET /api/auth/me',
            },
            tasks: {
                getAll: 'GET /api/tasks',
                create: 'POST /api/tasks',
                update: 'PUT /api/tasks/:id',
                delete: 'DELETE /api/tasks/:id',
                toggle: 'PATCH /api/tasks/:id/toggle',
            },
        },
    });
});

// 404 handler
app.use((_req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message: `Route ${_req.originalUrl} not found`,
    });
});

// Global error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
    });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`\n🚀 TaskFlow Server running on port ${PORT}`);
        console.log(`📍 URL: http://localhost:${PORT}`);
        console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}\n`);
    });
});
