# Secure Note-Taking REST API (Backend)

REST API for a secure note-taking application built with Node.js, Express, and MongoDB (Mongoose), featuring role-based access control (RBAC), database indexing, and MongoDB aggregation pipelines.

## Features
- **Authentication**: JWT authentication with bcrypt password hashing
- **Role-Based Access Control**:
  - `User`: Manage own notes (create, read, update, delete, paginated list)
  - `Admin`: Full user management + view all users' notes
- **Database Indexing**: Explicit indexing defined via `schema.index()` targeting queries with zero redundant indexes
- **Aggregation Pipelines**:
  - Scenario 1: Group users by interests (`collection.aggregate()`)
  - Scenario 2: Retrieve user posts with `$lookup`
- **Pagination**: Implemented across all collection list views
- **Rate Limiting**: Configured using `express-rate-limit` with strict brute-force protection for `/api/auth/*` and general DDoS protection for `/api/*`

## Setup & Running

1. Install dependencies:
   ```bash
   npm install
   ```

2. Seed sample data:
   ```bash
   npm run seed
   ```

3. Verify database indexes & explain plan:
   ```bash
   npm run verify
   ```

4. Start API server:
   ```bash
   npm start
   # Server runs on http://localhost:5000
   ```

## Seed Credentials
- **Admin**: `admin@example.com` / `adminpassword123`
- **User 1 (Alice)**: `alice@example.com` / `userpassword123`
- **User 2 (Bob)**: `bob@example.com` / `userpassword123`
- **User 3 (Charlie)**: `charlie@example.com` / `userpassword123`
