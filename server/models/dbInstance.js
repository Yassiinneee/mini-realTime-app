import mongoose from 'mongoose';
import { CONFIG } from '../config/config.js';

let isConnected = false;

export const connectDB = async () => {
  try {
    let mongoURI = CONFIG.MONGODB_URI || '';
    
    // Validate URI schema
    if (!mongoURI.startsWith('mongodb://') && !mongoURI.startsWith('mongodb+srv://')) {
      console.warn(`Invalid MongoDB scheme in "${mongoURI}". Falling back to default local MongoDB.`);
      mongoURI = 'mongodb://127.0.0.1:27017/chat-app';
    }
    
    // Log the connection target safely without credentials
    const safeURI = mongoURI.includes('@') ? mongoURI.split('@').pop() : mongoURI;
    console.log(`Connecting to MongoDB at: ${safeURI}...`);

    // Disable command buffering globally so Mongoose operations fail fast
    // when connection is not established, allowing us to fall back immediately
    mongoose.set('bufferCommands', false);

    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000, // Fail fast if MongoDB is not reachable
    });
    
    isConnected = true;
    console.log('Successfully connected to MongoDB.');
  } catch (error) {
    isConnected = false;
    console.error('MongoDB connection error:', error.message);
    console.warn('MongoDB connection failed. The application will use JSON file-based database fallback.');
  }
};

export const isDBConnected = () => {
  return isConnected && mongoose.connection.readyState === 1;
};
