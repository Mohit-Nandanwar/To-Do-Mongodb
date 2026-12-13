const mongoose = require('mongoose');

let memoryServer;

/** Connect to configured MongoDB. Set USE_MEMORY_DB=true for an ephemeral local demo database. */
async function connectDB(uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/todo_app') {
  try {
    if (process.env.USE_MEMORY_DB === 'true') {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      uri = `${memoryServer.getUri()}todo_app`;
      console.log('Using temporary in-memory MongoDB; data will be lost when the process stops.');
    }
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    if (memoryServer) await memoryServer.stop();
    throw error;
  }
}

module.exports = connectDB;
