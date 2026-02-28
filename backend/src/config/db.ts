/**
 * MongoDB Connection Configuration
 * ---------------------------------
 * Connects to MongoDB using Mongoose.
 * The connection string comes from the .env file (MONGO_URI variable).
 */

import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI as string);
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error: any) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        process.exit(1);
    }
};

export default connectDB;
