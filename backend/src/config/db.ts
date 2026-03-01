import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {

    try {
        const conn = await mongoose.connect(process.env.MONGO_URI as string);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error: any) {
        console.error(`MongoDB Connection Error: ${error.message}`);
        console.log(process.env.MONGO_URI);
        process.exit(1);
    }
};

export default connectDB;
