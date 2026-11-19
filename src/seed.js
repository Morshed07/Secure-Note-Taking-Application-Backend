require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('./config/db');
const User = require('./models/User');
const Note = require('./models/Note');
const Post = require('./models/Post');

const populateSeed = async () => {
  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Note.deleteMany({}),
    Post.deleteMany({}),
  ]);

  console.log('Seeding Users...');
  // Create Admin User
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'adminpassword123',
    role: 'admin',
    interests: ['management', 'cybersecurity', 'chess'],
  });

  // Create Regular Users
  const alice = await User.create({
    name: 'Alice Johnson',
    email: 'alice@example.com',
    password: 'userpassword123',
    role: 'user',
    interests: ['reading', 'chess', 'travel'],
  });

  const bob = await User.create({
    name: 'Bob Smith',
    email: 'bob@example.com',
    password: 'userpassword123',
    role: 'user',
    interests: ['coding', 'gaming', 'reading'],
  });

  const charlie = await User.create({
    name: 'Charlie Brown',
    email: 'charlie@example.com',
    password: 'userpassword123',
    role: 'user',
    interests: ['travel', 'photography', 'chess'],
  });

  console.log('Seeding Notes...');
  // Create multiple notes per user to test pagination & sorting
  const notesData = [
    // Alice's notes
    { title: "Alice's Secret Ideas", content: 'Working on a new algorithm for graph traversal.', userId: alice._id },
    { title: 'Grocery & Books List', content: 'Buy: Sci-Fi novels, Milk, Coffee beans, Almonds.', userId: alice._id },
    { title: 'Chess Strategy 2026', content: 'Focus on Sicilian Defense and King pawn openings.', userId: alice._id },
    { title: 'Vacation Plan', content: 'Plan trip to Norway fjords next summer.', userId: alice._id },
    { title: 'Meeting Notes with Client', content: 'Discuss database indexing and aggregation performance.', userId: alice._id },
    
    // Bob's notes
    { title: "Bob's Dev Log #1", content: 'Refactored Express authentication middleware today.', userId: bob._id },
    { title: "Bob's Dev Log #2", content: 'Tested MongoDB compound indexes for ESR compliance.', userId: bob._id },
    { title: 'Favorite Games to Play', content: 'Civilization VI, Elden Ring, Baldur Gate 3.', userId: bob._id },
    { title: 'Book Recommendations', content: 'Designing Data-Intensive Applications by Martin Kleppmann.', userId: bob._id },

    // Charlie's notes
    { title: 'Photography Location Scout', content: 'Sunset photoshoot at Old Harbor viewpoint.', userId: charlie._id },
    { title: 'Camera Gear Checklist', content: 'Sony A7IV, 24-70mm f/2.8 GM, extra batteries, ND filters.', userId: charlie._id },

    // Admin's notes
    { title: 'System Architecture Notes', content: 'Verify RBAC policies and audit logging.', userId: admin._id },
    { title: 'Security Audit Q1', content: 'Review token expiration times and password complexity rules.', userId: admin._id },
  ];

  await Note.insertMany(notesData);

  console.log('Seeding Posts...');
  // Create posts in Posts collection for Scenario 2 ($lookup) testing
  const postsData = [
    { title: 'Why Indexes Matter in Production', content: 'Without proper indexes, large MongoDB collections face full table scans.', userId: alice._id },
    { title: 'My Favorite Chess Openings', content: 'A comprehensive guide to Queen Gambit Accepted.', userId: alice._id },
    { title: 'Introduction to MongoDB Aggregation Pipelines', content: 'Understanding $match, $unwind, $group, and $lookup stages in detail.', userId: bob._id },
    { title: 'React + Vite in 2026', content: 'Choosing the right frontend setup for fast API-driven web applications.', userId: bob._id },
    { title: 'Top 5 Photography Tips for Beginners', content: 'Rule of thirds, golden hour lighting, and composition basics.', userId: charlie._id },
    { title: 'Official Platform Security Guidelines', content: 'Please follow best practices regarding passwords and tokens.', userId: admin._id },
  ];

  await Post.insertMany(postsData);

  console.log('========================================================');
  console.log('✅ Database seeded successfully!');
  console.log('========================================================');
  console.log('Admin Account:');
  console.log('  Email:    admin@example.com');
  console.log('  Password: adminpassword123');
  console.log('  Role:     admin');
  console.log('--------------------------------------------------------');
  console.log('User Accounts:');
  console.log('  Email:    alice@example.com (Password: userpassword123)');
  console.log('  Email:    bob@example.com   (Password: userpassword123)');
  console.log('  Email:    charlie@example.com (Password: userpassword123)');
  console.log('========================================================');
};

const seedData = async () => {
  try {
    await connectDB();
    await populateSeed();
  } catch (err) {
    console.error('Seeding error:', err);
  } finally {
    await disconnectDB();
  }
};

if (require.main === module) {
  seedData();
}

module.exports = { seedData, populateSeed };
