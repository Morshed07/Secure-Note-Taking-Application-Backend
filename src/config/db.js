const mongoose = require('mongoose');
let mongoServer = null;

const connectDB = async () => {
  try {
    let uri = process.env.MONGODB_URI;

    if (process.env.USE_MEMORY_DB === 'true') {
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        mongoServer = await MongoMemoryServer.create();
        uri = mongoServer.getUri();
        console.log('Using in-memory MongoDB server at:', uri);
      } catch (memErr) {
        console.warn('Could not start MongoMemoryServer, falling back to MONGODB_URI:', memErr.message);
      }
    }

    const conn = await mongoose.connect(uri, {
      autoIndex: true, // Build indexes defined via schema.index()
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
};

module.exports = { connectDB, disconnectDB };
