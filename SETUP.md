# Athlete Management System - Setup Guide

## Prerequisites

- Node.js 18+ (v20 recommended)
- PostgreSQL 14+ (local or cloud)
- pnpm (or npm/yarn)

## Local Development Setup

### 1. Database Setup

#### Option A: PostgreSQL Local Installation
```bash
# macOS (using Homebrew)
brew install postgresql
brew services start postgresql

# Create database
createdb athlete_management

# Verify connection
psql -U postgres -d athlete_management -c "SELECT 1"
```

#### Option B: PostgreSQL Docker
```bash
docker run --name postgres-ams \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=athlete_management \
  -p 5432:5432 \
  -d postgres:16-alpine
```

#### Option C: Cloud PostgreSQL (Free Options)
- **Supabase.com** - Free tier with 500MB database
- **Railway.app** - Free credits
- **Render.com** - Free PostgreSQL database
- **Neon** - Serverless PostgreSQL with free tier

### 2. Environment Setup

```bash
# Copy environment variables
cp .env.example .env.local

# Edit .env.local and update DATABASE_URL
# Example for local PostgreSQL:
# DATABASE_URL="postgresql://postgres:postgres@localhost:5432/athlete_management"

# Generate JWT secret (recommended)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# Copy the output to JWT_SECRET in .env.local
```

### 3. Initialize Prisma

```bash
# Install dependencies
pnpm install

# Generate Prisma Client
pnpm prisma generate

# Create database schema
pnpm prisma migrate dev --name init

# (Optional) Seed database with sample data
pnpm prisma db seed
```

### 4. Start Development Server

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

## Database Migrations

### Create a New Migration
```bash
pnpm prisma migrate dev --name describe_changes
```

### View Database
```bash
pnpm prisma studio
```

### Deploy Migrations (Production)
```bash
pnpm prisma migrate deploy
```

## Docker Setup (Optional)

### Build Docker Image
```bash
docker build -t athlete-management-system .
```

### Run Container
```bash
docker run -p 3000:3000 \
  --env DATABASE_URL="postgresql://..." \
  --env JWT_SECRET="your-secret" \
  athlete-management-system
```

## Project Structure

```
/app
  /api                 # API routes
    /auth              # Authentication endpoints
    /athletes          # Athlete management
    /coaches           # Coach management
    /sessions          # Session management
    /exercises         # Exercise library
    /wellness          # Wellness tracking
    /performance       # Performance testing
  /dashboard           # Role-based dashboards
    /athlete
    /coach
    /admin
  /components          # Reusable components
  /lib                 # Utilities and helpers

/prisma
  schema.prisma        # Database schema

/public                # Static assets
```

## Key Features

### User Roles (MVP)
- **Super Admin**: Organization and system management
- **Head Coach**: Session planning and athlete oversight
- **Athlete**: Workout tracking and self-monitoring

### Core Functionality
- User authentication with JWT
- Role-based access control (RBAC)
- Athlete profile management with images
- Coach profile management
- Periodization (Macrocycle → Mesocycle → Microcycle)
- Exercise library and session planning
- Session attendance tracking
- Exercise completion logging
- Wellness tracking (sleep, mood, energy, etc.)
- Performance testing and body measurements
- File uploads for documents, images, videos

## Troubleshooting

### Database Connection Error
```
Error: P1000 (or similar database connection error)
```
Solution:
- Verify DATABASE_URL is correct
- Check PostgreSQL is running: `pg_isready -h localhost`
- Test connection: `psql $DATABASE_URL -c "SELECT 1"`

### Prisma Client Generation Error
```bash
pnpm prisma generate
# or
pnpm prisma db push --skip-generate
```

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
# or use different port
PORT=3001 pnpm dev
```

## Production Deployment

### Vercel Deployment
```bash
# Connect GitHub repository
# Set environment variables in Vercel dashboard
# Deploy automatically on push to main

# Run migrations before first deployment
pnpm prisma migrate deploy
```

### Self-Hosted Deployment
See `Dockerfile` for containerized deployment

## Next Steps

1. Set up database connection
2. Run migrations: `pnpm prisma migrate dev --name init`
3. Start dev server: `pnpm dev`
4. Visit `http://localhost:3000`
5. Register and create organization
6. Begin adding athletes and coaches
