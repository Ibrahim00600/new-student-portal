# Cosmopolitan Student Portal Documentation

Welcome to the documentation for the Cosmopolitan Student Portal - a modern Next.js Progressive Web App.

## 📚 Documentation Index

### Project Documentation
- **[COSMOPOLITAN_STUDENT_PORTAL_REQUIREMENTS.md](./COSMOPOLITAN_STUDENT_PORTAL_REQUIREMENTS.md)** - Complete project requirements, features checklist, and implementation guide
- **[PHASE1_COMPLETE.md](./PHASE1_COMPLETE.md)** - Phase 1 setup completion report

### Quick Links

#### For Developers
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Development Workflow](#️-development-workflow)
- [Testing Guide](#-testing-guide)

#### For Project Managers
- [Feature Checklist](./COSMOPOLITAN_STUDENT_PORTAL_REQUIREMENTS.md#-complete-feature-checklist)
- [Timeline Estimate](./COSMOPOLITAN_STUDENT_PORTAL_REQUIREMENTS.md#-project-timeline-estimate)
- [Success Criteria](./COSMOPOLITAN_STUDENT_PORTAL_REQUIREMENTS.md#-success-criteria)

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+ installed
- MySQL server running on localhost:3306
- Database: `cosmopolitanedu_db`

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Setup environment variables**
   ```bash
   # .env file should already exist with:
   DATABASE_URL="mysql://root:Password@localhost:3306/cosmopolitanedu_db"
   JWT_SECRET=EUNIVERSITYSECRETFORUSERLOGIN
   NEXT_PUBLIC_API_URL=http://localhost:3000
   ```

3. **Introspect database** (if not done yet)
   ```bash
   npx prisma db pull
   npx prisma generate
   ```

4. **Seed test user** (optional)
   ```bash
   npx prisma db seed
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
cosmopolitan-portal/
├── docs/                       # 📚 Documentation
│   ├── README.md              # This file
│   ├── COSMOPOLITAN_STUDENT_PORTAL_REQUIREMENTS.md
│   └── PHASE1_COMPLETE.md
│
├── public/                     # Static assets
│   ├── logo.png               # App icons
│   └── manifest.json          # PWA manifest
│
├── prisma/                     # Database
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed script
│
└── src/
    ├── app/                   # Next.js App Router pages
    ├── components/            # React components
    │   ├── providers/        # Context providers
    │   └── ui/               # shadcn/ui components
    ├── hooks/                # Custom React hooks
    ├── lib/                  # Utilities
    │   ├── db/              # Database utilities
    │   ├── animations.ts    # Framer Motion variants
    │   ├── prisma.ts        # Prisma client
    │   └── query-client.ts  # TanStack Query config
    ├── stores/              # Zustand state stores
    └── types/               # TypeScript types
```

---

## 🛠️ Development Workflow

### Available Commands

```bash
# Development
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Build for production
npm start            # Start production server

# Database
npx prisma studio    # Open Prisma Studio (GUI)
npx prisma db pull   # Introspect database
npx prisma generate  # Generate Prisma Client
npx prisma db seed   # Seed test data

# Code Quality
npm run lint         # Run ESLint
npm run test         # Run tests (when configured)
```

### Development Mode Features
- Hot reload enabled
- React Query DevTools (bottom-right corner)
- Quick dev login button (25A-MED-NSC-0239 credentials)
- Detailed error messages

---

## 📱 PWA Features

This app is a **Progressive Web App** that can be installed on:
- 📱 Mobile devices (iOS, Android)
- 💻 Desktop (Windows, Mac, Linux)
- 🌐 Browsers (Chrome, Edge, Safari)

### PWA Capabilities
- ✅ Offline support
- ✅ Push notifications
- ✅ Background sync
- ✅ Install prompt
- ✅ App shortcuts
- ✅ 4-minute cache with auto-refetch

---

## 🧪 Testing Guide

### Test User Credentials
```
StudentID: 25A-MED-NSC-0239
Password: Test@123
Email: test@cosmopolitan.edu
```

### Manual Testing Checklist
- [ ] Can log in with 25A-MED-NSC-0239 credentials
- [ ] Dashboard loads with student data
- [ ] PWA can be installed
- [ ] App works offline
- [ ] Push notifications work
- [ ] Forms validate inputs
- [ ] Toast notifications appear

---

## 🔐 Security Features

- ✅ JWT authentication with HTTP-only cookies
- ✅ Password hashing with bcrypt (12 rounds)
- ✅ Input validation with Zod
- ✅ XSS protection with DOMPurify
- ✅ CSRF protection
- ✅ Rate limiting on API routes
- ✅ SQL injection prevention (Prisma)
- ✅ Security headers configured

---

## 📊 Performance Targets

- **Lighthouse Score**: > 90
- **First Load**: < 3 seconds
- **Time to Interactive**: < 3 seconds
- **Bundle Size**: < 150 kB (gzipped)
- **API Response**: < 500ms

---

## 🎨 UI Components

### Form Components
- **FloatLabelInput** - Animated floating label inputs
- **FloatTextarea** - Animated floating label textareas
- **SearchableSelect** - Searchable dropdown with virtualization

### Layout Components
- **Header** - App header with navigation
- **Sidebar** - Collapsible sidebar
- **Footer** - App footer
- **PageHeader** - Page title with breadcrumbs

### Feedback Components
- **Toast** - Toast notifications (Sonner)
- **Modal** - Animated modals
- **Loader** - Loading states
- **Alert** - Inline alerts

### Data Components
- **DataTable** - Sortable, filterable tables
- **Card** - Content cards
- **Badge** - Status badges

---

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check MySQL is running
mysql -u root -p
# Password: Password

# Verify database exists
mysql> SHOW DATABASES;
mysql> USE cosmopolitanedu_db;
mysql> SHOW TABLES;
```

### Prisma Issues
```bash
# Reset Prisma client
rm -rf node_modules/.prisma
npx prisma generate

# Re-introspect database
npx prisma db pull
```

### Build Errors
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install

# Clear Next.js cache
rm -rf .next
npm run build
```

---

## 📞 Support & Resources

### Documentation
- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [TanStack Query](https://tanstack.com/query)
- [shadcn/ui](https://ui.shadcn.com)
- [Tailwind CSS](https://tailwindcss.com/docs)

### Project Documentation
- **Requirements**: [COSMOPOLITAN_STUDENT_PORTAL_REQUIREMENTS.md](./COSMOPOLITAN_STUDENT_PORTAL_REQUIREMENTS.md)
- **Phase 1 Report**: [PHASE1_COMPLETE.md](./PHASE1_COMPLETE.md)

---

## 📈 Development Phases

### ✅ Phase 1: Setup (Complete)
- Next.js project initialization
- PWA configuration
- State management setup
- UI foundation
- Database configuration

### 🔄 Phase 2: Authentication (Current)
- Login page
- Authentication API routes
- JWT middleware
- Password reset
- Session management

### ⏳ Phase 3: Dashboard (Next)
- Dashboard layout
- Student info widget
- GPA/CGPA display
- Performance charts
- Timetable widget

### 📋 Future Phases
See [Project Timeline](./COSMOPOLITAN_STUDENT_PORTAL_REQUIREMENTS.md#-project-timeline-estimate) for complete roadmap.

---

## 🎯 Current Status

**Phase**: Phase 1 ✅ Complete
**Next**: Phase 2 - Authentication System
**Build**: Passing ✅
**Vulnerabilities**: 0 ✅

---

**Last Updated**: October 14, 2025
**Version**: 0.1.0
**Maintainers**: Cosmopolitan Education Development Team
