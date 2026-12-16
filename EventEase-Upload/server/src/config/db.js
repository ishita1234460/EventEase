const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer = null;

/**
 * Connects to MongoDB using MONGO_URI. If no local/remote MongoDB daemon is reachable
 * and USE_MEMORY_DB_FALLBACK is enabled, starts an in-memory MongoDB instance so the
 * full Mongoose schema and query layer works out of the box.
 */
async function connectDB() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eventease';
  const allowFallback = process.env.USE_MEMORY_DB_FALLBACK !== 'false';

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return { mode: 'external', uri: mongoUri };
  } catch (err) {
    if (!allowFallback) {
      console.error('MongoDB connection failed:', err.message);
      throw err;
    }
    console.warn(`Local MongoDB unavailable (${err.message}). Starting MongoMemoryServer fallback...`);
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'eventease' },
    });
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log(`MongoDB (in-memory instance) connected: ${memUri}`);
    return { mode: 'memory', uri: memUri };
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
