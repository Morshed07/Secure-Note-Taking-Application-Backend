require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { connectDB } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const noteRoutes = require('./routes/noteRoutes');
const postRoutes = require('./routes/postRoutes');
const aggregationRoutes = require('./routes/aggregationRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/aggregations', aggregationRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Secure Note-Taking REST API',
  });
});

// Centralized error handler
app.use(errorHandler);

const User = require('./models/User');
const { populateSeed } = require('./seed');

const PORT = process.env.PORT || 5000;

// Connect DB and start server
const startServer = async () => {
  await connectDB();

  // Auto-seed if database is empty (e.g. In-Memory server)
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    console.log('Database is empty. Populating with initial seed data...');
    await populateSeed();
  }

  const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🔗 REST API available at http://localhost:${PORT}/api`);
  });
  return server;
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
