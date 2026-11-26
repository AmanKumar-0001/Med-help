import mongoose from 'mongoose';
import { startMemoryDb } from './memoryDb.js';

let isConnected = false;

export const connectDB = async () => {
  if (isConnected) return;

  const primaryUri = process.env.MONGODB_URI;

  try {
    // Attempt connecting to primary URI with short timeout
    mongoose.set('strictQuery', true);
    await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: 2000,
    });
    isConnected = true;
    console.log('[Database] Connected to primary MongoDB instance.');
  } catch (err) {
    console.warn(`[Database] Primary MongoDB unreachable (${err.message}). Starting In-Memory MongoDB Server fallback...`);
    try {
      const memoryUri = await startMemoryDb();
      await mongoose.connect(memoryUri);
      isConnected = true;
      console.log(`[Database] In-Memory MongoDB Server connected at: ${memoryUri}`);
    } catch (memErr) {
      console.error('[Database] Failed to initialize in-memory fallback:', memErr);
      throw memErr;
    }
  }
};

export const closeDB = async () => {
  if (isConnected) {
    await mongoose.disconnect();
    isConnected = false;
  }
};
