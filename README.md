# Athlete Management System (AMS)

A comprehensive, enterprise-grade platform for managing athletes, coaches, training sessions, and performance metrics. Built with Next.js 15, Prisma ORM, and PostgreSQL.

## 🎯 Features

### MVP (Phase 1)
- **User Authentication**: Secure JWT-based authentication with bcrypt password hashing
- **Role-Based Access Control**: Super Admin, Head Coach, and Athlete roles
- **Athlete Management**: Create and manage athlete profiles with detailed metrics
- **Coach Management**: Add coaches with specialization and certification tracking
- **Organization Management**: Multi-tenant support with organizations
- **User Dashboard**: Role-specific dashboards with quick stats and actions

### Planned Features
- **Periodization System**: Macrocycle → Mesocycle → Microcycle planning
- **Exercise Library**: Customizable exercises with videos and instructions
- **Session Management**: Create training sessions with drag-and-drop exercise builder
- **Attendance Tracking**: Track athlete attendance and reasons for absence
- **Wellness Logging**: Sleep, mood, energy, soreness, injury status, stress tracking
- **Performance Testing**: Track vertical jump, sprints, agility, and custom metrics
- **Body Measurements**: Height, weight, body fat, muscle mass tracking
- **Advanced Reporting**: PDF/Excel exports, performance trends, analytics
- **Real-time Notifications**: Session reminders, achievement alerts
- **Messaging System**: In-app messaging between coaches and athletes
- **Mobile App**: React Native companion app for athletes and coaches

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | Next.js 15, React 19, TypeScript |
| **Backend** | Next.js API Routes, Node.js |
| **Database** | PostgreSQL, Prisma ORM |
| **Authentication** | JWT, bcryptjs |
| **Styling** | Tailwind CSS |
| **Data Fetching** | SWR, Axios |
| **Forms** | React Hook Form, Zod validation |
| **Charts** | Recharts |
| **Deployment** | Vercel, Docker |
| **CI/CD** | GitHub Actions |

## 📋 Prerequisites

- **Node.js**: v18 or higher (v20 recommended)
- **PostgreSQL**: v14 or higher (local, Docker, or cloud)
- **pnpm**: v10+ (or npm/yarn)
- **Git**: For version control

## 🚀 Quick Start

### 1. Clone Repository
```bash
git clone <repository-url>
cd athlete-management-system
```

### 2. Install Dependencies
```bash
pnpm install
```

### 3. Set Up Environment
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```
DATABASE_URL="postgresql://user:password@localhost:5432/athlete_management"
JWT_SECRET="$(openssl rand -base64 32)"
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

### 4. Set Up Database

#### Option A: Local PostgreSQL
```bash
# Create database
createdb athlete_management

# Run migrations
pnpm prisma migrate dev --name init

# (Optional) Open Prisma Studio
pnpm prisma studio
```

#### Option B: Docker
```bash
# Start PostgreSQL container
docker run --name postgres-ams \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=athlete_management \
  -p 5432:5432 \
  -d postgres:16-alpine

# Run migrations
pnpm prisma migrate dev --name init
```

### 5. Start Development Server
```bash
pnpm dev
```

Visit `http://localhost:3000` and log in with test credentials.

## 📁 Project Structure

```
athlete-management-system/
├── app/
│   ├── api/                    # API routes
│   │   ├── auth/               # Authentication endpoints
│   │   ├── athletes/           # Athlete CRUD operations
│   │   ├── coaches/            # Coach CRUD operations
│   │   ├── sessions/           # Session management
│   │   ├── exercises/          # Exercise library
│   │   ├── wellness/           # Wellness tracking
│   │   └── performance/        # Performance testing
│   ├── dashboard/              # Protected dashboard
│   │   ├── athletes/           # Athlete management page
│   │   ├── coaches/            # Coach management page
│   │   ├── profile/            # User profile page
│   │   └── layout.tsx          # Dashboard layout with sidebar
│   ├── auth/                   # Authentication pages
│   │   ├── login/
│   │   └── register/
│   ├── globals.css
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Home page (redirects)
├── components/
│   └── ui/                     # Reusable UI components
│       ├── button.tsx
│       └── input.tsx
├── lib/
│   ├── auth.ts                 # Authentication utilities
│   ├── api.ts                  # API response helpers
│   ├── db.ts                   # Prisma client setup
│   ├── validations.ts          # Zod schemas
│   └── hooks/
│       ├── useAuth.ts          # Auth hook for client components
│       └── useData.ts          # Data fetching hooks
├── prisma/
│   └── schema.prisma           # Database schema
├── public/                     # Static assets
├── Dockerfile                  # Docker build configuration
├── docker-compose.yml          # Docker Compose for development
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI/CD
├── .env.example                # Environment variables template
├── SETUP.md                    # Detailed setup guide
└── README.md                   # This file
```

## 🔐 User Roles & Permissions

### Super Admin
- Create and manage organizations
- Manage all coaches in organization
- Manage all athletes
- View analytics and reports
- System settings

### Head Coach
- Manage assigned athletes
- Create training sessions and exercises
- Track athlete attendance
- Log performance tests and wellness data
- View athlete reports

### Athlete
- View assigned coaches
- Track own workouts
- Log wellness metrics
- View performance history
- Upload profile photo

## 📊 Database Schema

### Core Tables
- **users**: User accounts with authentication
- **organizations**: Multi-tenant organization support
- **athletes**: Athlete profiles and metadata
- **coaches**: Coach profiles with specialization
- **exercises**: Exercise library
- **sessions**: Training sessions
- **session_exercises**: Exercises in a session
- **session_attendances**: Attendance tracking
- **exercise_completions**: Athlete workout logs
- **wellness_logs**: Sleep, mood, energy tracking
- **performance_tests**: Test results (vertical jump, sprint, etc.)
- **body_measurements**: Height, weight, body composition
- **files**: File uploads (photos, videos, documents)
- **notifications**: User notifications
- **messages**: In-app messaging

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Athletes
- `GET /api/athletes` - List athletes
- `POST /api/athletes` - Create athlete
- `GET /api/athletes/[id]` - Get athlete details
- `PUT /api/athletes/[id]` - Update athlete
- `DELETE /api/athletes/[id]` - Delete athlete

### Coaches
- `GET /api/coaches` - List coaches
- `POST /api/coaches` - Create coach
- `GET /api/coaches/[id]` - Get coach details
- `PUT /api/coaches/[id]` - Update coach
- `DELETE /api/coaches/[id]` - Delete coach

## 🐳 Docker Deployment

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

### Docker Compose (Development)
```bash
# Start services
docker-compose up -d

# Run migrations
docker-compose exec app pnpm prisma migrate dev

# Stop services
docker-compose down
```

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Connect GitHub repo to Vercel
# Set environment variables in Vercel dashboard
# Automatic deployments on push to main branch

# Before first deployment, run migrations
pnpm prisma migrate deploy
```

### Self-Hosted (Docker + CI/CD)
1. Set up Docker registry (Docker Hub, GitHub Container Registry, etc.)
2. Configure GitHub Actions secrets:
   - `DOCKER_USERNAME`
   - `DOCKER_PASSWORD`
   - `VERCEL_TOKEN` (if using Vercel)
3. Push to main branch to trigger automated deployment

## 📝 Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/athlete_management

# Authentication
JWT_SECRET=your-super-secret-jwt-key

# Application
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development

# Optional: Cloud Storage
# FILE_STORAGE_TYPE=s3
# AWS_S3_BUCKET=your-bucket
# AWS_S3_REGION=us-east-1
# AWS_ACCESS_KEY_ID=your-key
# AWS_SECRET_ACCESS_KEY=your-secret
```

## 🧪 Testing

### Run Linter
```bash
pnpm lint
```

### Type Check
```bash
pnpm tsc --noEmit
```

### Database Migrations
```bash
# Create new migration
pnpm prisma migrate dev --name describe_changes

# View database
pnpm prisma studio

# Deploy migrations (production)
pnpm prisma migrate deploy
```

## 📈 Performance Optimization

- Server-side rendering (SSR) for dashboard pages
- SWR for client-side data fetching with caching
- Prisma query optimization with eager loading
- Image optimization with Next.js Image component
- CSS modules and Tailwind CSS for styling
- Database indexing on frequently queried fields

## 🔒 Security Considerations

- ✅ Passwords hashed with bcryptjs (10 salt rounds)
- ✅ JWT tokens with 7-day expiration
- ✅ HTTP-only secure cookies
- ✅ Input validation with Zod
- ✅ SQL injection prevention with Prisma
- ✅ CORS protection
- ✅ Rate limiting (to be implemented)
- ✅ Audit logging (to be implemented)

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Verify PostgreSQL is running
pg_isready -h localhost

# Check connection string
psql $DATABASE_URL -c "SELECT 1"
```

### Prisma Client Error
```bash
pnpm prisma generate
pnpm prisma db push
```

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [TypeScript](https://www.typescriptlang.org)
- [React Documentation](https://react.dev)

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Open a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🎓 Getting Help

- Check [SETUP.md](./SETUP.md) for detailed setup instructions
- Review API documentation in `/api` folders
- Check database schema in `prisma/schema.prisma`
- Open an issue on GitHub for bugs/features

---

**Built with ❤️ for athletes, coaches, and sports organizations**
