import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';

// Type for the decoded JWT payload
interface JwtPayload {
    id: string;
}

const authMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> => {
    try {
        let token: string | undefined;

        // Extract token from "Bearer <token>" header
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')
        ) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            res.status(401).json({
                success: false,
                message: 'Not authorized — no token provided',
            });
            return;
        }

        // Verify the token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET as string,
        ) as JwtPayload;

        // Find the user and attach to request
        const user = await User.findById(decoded.id).select('-password');

        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Not authorized — user not found',
            });
            return;
        }

        req.user = user;
        next();
    } catch (error: any) {
        console.error('Auth middleware error:', error.message);
        res.status(401).json({
            success: false,
            message: 'Not authorized — invalid token',
        });
    }
};

export default authMiddleware;
