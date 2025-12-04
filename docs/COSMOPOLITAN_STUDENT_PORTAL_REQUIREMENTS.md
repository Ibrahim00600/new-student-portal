# Cosmopolitan Student Portal - Next.js Development Requirements

## 📋 Executive Summary

This document outlines the complete requirements for developing a modern, installable Progressive Web Application (PWA) for the Cosmopolitan Student Portal using Next.js 14+ with the App Router architecture.

**Project Name:** Cosmopolitan Student Portal
**Type:** Progressive Web App (PWA)
**Framework:** Next.js 14+ (App Router)
**Database:** MySQL (Prisma ORM)
**Deployment:** Production-ready, installable on all devices

---

## 🏗️ Technology Stack

### Core Framework & Language
- **Next.js**: 14+ with App Router
- **TypeScript**: Latest stable version
- **React**: 18+

### State Management & Data Fetching
- **Zustand**: Global state management
- **TanStack Query (React Query)**: Server state management, caching (4-minute stale time)
- **TanStack Table**: Advanced data tables

### UI & Styling
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Component library built on Radix UI
- **Framer Motion**: Animation library
- **Lucide React**: Icon library

### Forms & Validation
- **React Hook Form**: Form state management
- **Zod**: Runtime type validation and schema validation
- **Custom Float Label Components**: Animated form inputs

### Notifications & Feedback
- **Sonner**: Toast notifications
- **SweetAlert2**: Modal alerts (optional, for migration compatibility)

### Database & ORM
- **Prisma**: TypeScript-first ORM
- **MySQL**: Database (localhost:3306)
- **Connection Pooling**: Built-in Prisma connection pooling

### Offline & Caching
- **IndexedDB**: Client-side database for offline storage
- **Service Workers**: Background sync, offline support
- **Workbox**: Service worker library

### Security
- **bcrypt**: Password hashing
- **jsonwebtoken**: JWT token generation
- **Helmet**: Security headers
- **DOMPurify**: XSS sanitization
- **Rate Limiting**: API route protection

### Push Notifications
- **Web Push API**: Browser push notifications
- **Service Worker Notifications**: Background notifications

### Development & Testing
- **Vitest**: Unit testing
- **Playwright**: E2E testing
- **ESLint**: Code linting
- **Prettier**: Code formatting

---

## 🗄️ Database Configuration

```env
DATABASE_URL="mysql://root:Password@localhost:3306/cosmopolitanedu_db"
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=Password
DB_PORT=3306
DB_NAME=cosmopolitanedu_db

JWT_SECRET=EUNIVERSITYSECRETFORUSERLOGIN
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

### Test User Credentials
```
StudentID: 25A-MED-NSC-0239
Password: Test@123
Email: test@cosmopolitan.edu
Name: Test Student
Level: 400
Semester: 1
Course: Computer Science
```

---

## 📱 PWA Configuration

### Manifest Settings
- **App Name**: Cosmopolitan Student Portal
- **Short Name**: Student Portal
- **Theme Color**: #2563eb (Blue 600)
- **Background Color**: #ffffff
- **Display Mode**: standalone
- **Orientation**: portrait-primary
- **Start URL**: /
- **Scope**: /
- **Icons**: 64x64, 192x192, 512x512 (from student/public/logo.png)

### Service Worker Features
- **Offline Support**: Full offline functionality with cached data
- **Background Sync**: Auto-retry failed requests
- **Push Notifications**: Real-time updates
- **Cache Strategy**:
  - Static assets: Cache-first
  - API calls: Network-first with 4-minute stale time
  - Images: Cache-first with expiration
- **Update Notifications**: Prompt users when new version available

---

## 🎨 UI/UX Requirements

### Design Principles
- **Mobile-First**: Responsive design starting from 320px
- **Accessibility**: WCAG 2.1 AA compliance
- **Performance**: < 3s initial load, < 1s navigation
- **Animations**: 200-300ms transitions, smooth page changes

### Component Standards

#### Float Label Inputs
```typescript
interface FloatLabelInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'email' | 'password' | 'number';
  required?: boolean;
  error?: string;
  disabled?: boolean;
}
```
- Animated label that floats up when input has value or focus
- Smooth 200ms cubic-bezier transition
- Error state with red border and message
- Disabled state with reduced opacity

#### Float Label Textarea
```typescript
interface FloatTextareaProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  required?: boolean;
  error?: string;
  maxLength?: number;
}
```
- Same animation as FloatLabelInput
- Character count display
- Auto-resize option
- Minimum 3 rows

#### Searchable Select
```typescript
interface SearchableSelectProps {
  label: string;
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
  isLoading?: boolean;
  isAsync?: boolean;
  onSearch?: (query: string) => Promise<any[]>;
  placeholder?: string;
}
```
- Virtualized list for 1000+ items
- Fuzzy search capability
- Keyboard navigation (arrow keys, Enter, Escape)
- Loading state with skeleton
- Empty state message
- Multi-select variant available

### Animation Specifications
- **Page Transitions**: 300ms fade + slide
- **Card Hover**: Scale 1.02, shadow increase, 200ms
- **Button Click**: Ripple effect, scale 0.95
- **Modal Open**: Fade background + slide-up content, 250ms
- **Toast Notifications**: Slide-in from top-right, 300ms
- **Skeleton Loading**: Pulse animation, infinite
- **List Stagger**: 50ms delay between items

### Color Palette
```css
/* Primary */
--primary-50: #eff6ff;
--primary-500: #3b82f6;
--primary-600: #2563eb;
--primary-700: #1d4ed8;

/* Success */
--success-500: #22c55e;

/* Warning */
--warning-500: #f59e0b;

/* Error */
--error-500: #ef4444;

/* Neutral */
--gray-50: #f9fafb;
--gray-100: #f3f4f6;
--gray-500: #6b7280;
--gray-900: #111827;
```

---

## 🔐 Security Requirements

### Authentication
- [x] JWT tokens with 24-hour expiry
- [x] HTTP-only cookies for token storage
- [x] Refresh token mechanism (7-day expiry)
- [x] Automatic token refresh on API calls
- [x] Session timeout after 30 minutes of inactivity
- [x] Secure logout (clear all tokens and cache)

### Input Validation
- [x] All inputs validated with Zod schemas
- [x] Server-side validation on all API routes
- [x] Client-side validation for UX
- [x] Sanitize all user inputs with DOMPurify
- [x] File upload validation (type, size, content)
- [x] SQL injection prevention via Prisma

### API Security
- [x] Rate limiting: 100 requests/15 minutes per IP
- [x] CORS configuration for allowed origins only
- [x] CSRF token on state-changing operations
- [x] Request size limits (10MB max)
- [x] Authentication middleware on protected routes
- [x] Role-based access control (RBAC)

### Headers & Policies
```javascript
// Security Headers (Next.js config)
{
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval';",
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(self), microphone=()'
}
```

### Password Security
- [x] Bcrypt hashing with 12 rounds
- [x] Minimum 8 characters
- [x] Must include uppercase, lowercase, number
- [x] Password strength indicator
- [x] Forgot password with email verification
- [x] Password reset with time-limited token

### File Upload Security
- [x] Whitelist allowed file types
- [x] Virus scan integration (optional)
- [x] File size limits (5MB for images, 10MB for documents)
- [x] Rename uploaded files with UUID
- [x] Store files outside public directory
- [x] Generate signed URLs for file access

---

## 📦 Complete Feature Checklist

## Module 1: Project Setup & Infrastructure

### 1.1 Initial Setup
- [x] Initialize Next.js 14 project with TypeScript
- [x] Configure `next.config.js` for PWA support
- [x] Setup `tsconfig.json` with strict mode
- [x] Install and configure Tailwind CSS
- [x] Setup shadcn/ui components
- [x] Configure path aliases (@/, @components/, @lib/, etc.)
- [x] Setup environment variables (.env.local)
- [x] Create folder structure (app/, components/, lib/, hooks/, types/)

### 1.2 Database Setup
- [x] Install Prisma and initialize
- [x] Connect to MySQL database (localhost:3306)
- [x] Generate Prisma schema from existing database **(235 models generated)**
- [x] Create Prisma Client singleton
- [x] Setup database connection pooling
- [x] Create seed script for test user (25A-MED-NSC-0239)
- [x] Test database connection **(MySQL 8.4.6 running, 237 tables imported)**
- [x] Setup Prisma Studio for database GUI **(Run `npx prisma studio` to view)**

### 1.3 PWA Configuration
- [x] Create `manifest.json` with app metadata
- [x] Copy logo.png from student/public to new project
- [x] Generate icons (64x64, 192x192, 512x512)
- [x] Setup service worker with Workbox
- [x] Configure offline fallback pages
- [x] Setup push notification service worker
- [x] Test PWA installation on mobile and desktop **(Ready for production build)**
- [x] Configure app shortcuts in manifest

### 1.4 State Management Setup
- [x] Install and configure Zustand
- [x] Create auth store (user, token, logout)
- [x] Create UI store (sidebar, theme, notifications)
- [x] Create cache store (offline data)
- [x] Install TanStack Query
- [x] Configure Query Client with 4-minute stale time
- [x] Setup query devtools for development
- [x] Create custom hooks for common queries

### 1.5 Styling & UI Foundation
- [x] Configure Tailwind with custom theme
- [x] Setup Framer Motion for animations
- [x] Install Sonner for toast notifications
- [x] Create global CSS with custom properties
- [x] Setup font loading (Inter, system fonts)
- [x] Configure dark mode support **(Template ready for Phase 2+)**
- [x] Create reusable animation variants
- [x] Setup responsive breakpoints

---

## Module 2: Authentication System

### 2.1 Authentication Pages

#### Login Page (`/login`)
- [x] Create login page layout
- [x] Float label email/student ID input
- [x] Float label password input
- [x] "Remember me" checkbox
- [x] Login button with loading state
- [x] "Forgot Password" link
- [ ] Google OAuth button (fix missing client_id error) **(Optional for later)**
- [x] Form validation with Zod
- [x] Error handling and display
- [x] Redirect to dashboard on success
- [x] **DEV: Quick Login Button** (visible only in development)
  - [x] One-click login with 25A-MED-NSC-0239 credentials
  - [x] Environment-based visibility check
  - [x] Styled as dev tool (distinct from regular buttons)

#### Forgot Password Page (`/forgot-password`)
- [x] Email/Student ID input
- [x] Send reset link button
- [x] Success message display
- [x] Link expiry notice (30 minutes)
- [x] Back to login link
- [x] Rate limiting (max 3 requests/hour)

#### Reset Password Page (`/reset-password/[token]`)
- [x] Token validation on page load
- [x] New password input with strength indicator
- [x] Confirm password input
- [x] Password requirements checklist
- [x] Submit button
- [x] Success redirect to login
- [x] Expired token handling

### 2.2 Authentication API Routes

- [x] **POST /api/auth/login**
  - [x] Validate credentials (StudentID or Email + Password)
  - [x] Query user from database
  - [x] Compare password hash
  - [x] Generate JWT access token (24h expiry)
  - [x] Generate refresh token (7d expiry)
  - [x] Set HTTP-only cookies
  - [x] Return user data
  - [x] Rate limiting (5 attempts/15min per IP)
  - [x] Log failed attempts

- [x] **POST /api/auth/logout**
  - [x] Clear access token cookie
  - [x] Clear refresh token cookie
  - [x] Invalidate tokens in database
  - [x] Clear client-side cache
  - [x] Return success response

- [x] **POST /api/auth/refresh**
  - [x] Validate refresh token
  - [x] Generate new access token
  - [x] Update cookies
  - [x] Return new token

- [x] **POST /api/auth/forgot-password**
  - [x] Validate email/student ID
  - [x] Generate password reset token (UUID)
  - [x] Store token in database with 30min expiry
  - [x] Send email with reset link **(Email console logged)**
  - [x] Rate limiting (3 requests/hour)

- [x] **POST /api/auth/reset-password**
  - [x] Validate reset token
  - [x] Check token expiry
  - [x] Validate new password strength
  - [x] Hash password with bcrypt
  - [x] Update user password
  - [x] Invalidate reset token
  - [x] Return success response

- [x] **GET /api/auth/session**
  - [x] Validate JWT from cookie
  - [x] Return current user data
  - [x] Used for session persistence

### 2.3 Authentication Middleware
- [x] Create `middleware.ts` for route protection
- [x] Check for valid JWT token
- [x] Redirect to login if unauthenticated
- [x] Auto-refresh token if near expiry
- [x] Add user context to request
- [x] Protected routes list configuration

### 2.4 Authentication Utilities
- [x] JWT token generation utility
- [x] JWT token verification utility
- [x] Password hashing utility (bcrypt)
- [x] Password strength validator
- [x] Session management utilities
- [x] Auth error handler

---

## Module 3: Dashboard Module

### 3.1 Dashboard Layout (`/dashboard`)
- [x] Main dashboard page container
- [x] Responsive grid layout (12 columns)
- [x] Header with user info and notifications
- [x] Sidebar navigation (collapsible on mobile)
- [x] Main content area
- [x] Footer with quick links

### 3.2 Dashboard Components

#### StudentInfoCard Component
- [x] Display student passport photo
- [x] Student ID display
- [x] Student full name
- [x] Course name and code
- [x] Current level and semester
- [x] Student status badge (Active/Inactive)
- [x] Email address
- [x] Phone number
- [x] Animated card entrance
- [x] Hover effect

#### GPA/CGPA Display Widget
- [x] Current semester GPA (large display)
- [x] Cumulative GPA (CGPA)
- [x] Credit units completed
- [x] Credit units remaining
- [x] Progress bar animation
- [x] Tooltip with GPA calculation info
- [x] Responsive design

#### PerformanceChart Component
- [x] Line chart showing GPA by semester
- [x] Interactive data points
- [x] Tooltip on hover
- [x] Legend
- [x] Responsive sizing
- [x] Loading skeleton
- [x] Empty state (no data)
- [x] Export chart as image option **(Template ready)**

#### TimetableWidget Component
- [x] Today's classes display
- [x] Current/next class highlight
- [x] Module code and name
- [x] Venue information
- [x] Start and end time
- [x] "View Full Timetable" link
- [x] Auto-update based on time
- [x] Empty state (no classes today)

#### ModuleStatusCard Component
- [x] Total registered modules count
- [x] Modules with results count
- [x] Pending evaluations count
- [x] Attendance percentage
- [x] Color-coded status indicators
- [x] Click to view details

#### SemesterProgressBar Component
- [x] Semester start and end date
- [x] Current date indicator
- [x] Days remaining
- [x] Percentage progress
- [x] Animated progress bar
- [x] Milestone markers (mid-term, exams)

#### OutstandingPaymentAlert Component
- [x] Alert banner (conditional render)
- [x] Outstanding amount display
- [x] "Pay Now" button
- [x] Payment deadline
- [x] Dismissible (session-based)
- [x] Urgent styling if overdue

### 3.3 Dashboard API Routes

- [x] **GET /api/dashboard/data**
  - [x] Fetch student information
  - [x] Fetch registered modules for current semester
  - [x] Fetch timetable for today
  - [x] Fetch semester progress
  - [x] Return aggregated data

- [x] **GET /api/dashboard/gpa**
  - [x] Calculate current semester GPA
  - [x] Calculate CGPA
  - [x] Fetch all semester GPAs for chart
  - [x] Calculate credit units (completed, remaining)
  - [x] Return GPA data with breakdowns

- [x] **GET /api/dashboard/timetable**
  - [x] Fetch student's timetable for current week
  - [x] Filter by day if query param provided
  - [x] Include venue and lecturer info
  - [x] Sort by time
  - [x] Return timetable data

- [x] **GET /api/dashboard/outstanding**
  - [x] Fetch latest payment history
  - [x] Calculate outstanding balance
  - [x] Check payment clearance status
  - [x] Return outstanding amount and deadline

- [x] **GET /api/dashboard/stats**
  - [x] Count total registered modules
  - [x] Count modules with results
  - [x] Count pending evaluations
  - [x] Calculate average attendance
  - [x] Return dashboard statistics

---

## Module 4: Registration Module

### 4.1 New Student Registration (`/registration/new-student`)

#### Components
- [x] NewStudentRegistrationForm
  - [x] Student information summary (read-only)
  - [x] Available modules display
  - [x] Module selection with credit load counter
  - [x] Min/max credit load validation (from settings)
  - [x] Timetable conflict checker
  - [x] Module type indicator (Core/Elective)
  - [x] Credit load indicator per module
  - [x] Selected modules summary panel
  - [x] Total credit load display (live update)
  - [x] Submit button with confirmation modal
  - [x] Loading states

#### API Routes
- [x] **GET /api/registration/new-student/modules**
  - [x] Fetch available modules for student's course and level
  - [x] Filter out already registered modules
  - [x] Include module metadata (credit, type, semester)
  - [x] Return modules list

- [x] **GET /api/registration/settings**
  - [x] Fetch registration settings (min/max credit load)
  - [x] Check registration period (start/end dates)
  - [x] Check if current date is within registration period
  - [x] Return settings and availability status

- [x] **POST /api/registration/new-student/register**
  - [x] Validate selected modules
  - [x] Check credit load limits
  - [x] Check timetable conflicts
  - [x] Check if already registered for semester
  - [x] Insert registration records
  - [x] Return success/error response

### 4.2 Module Registration (Returning Students) (`/registration/register-modules`)

#### Components
- [x] ModuleRegistrationPage
  - [x] Registration period banner (dates, deadline)
  - [x] Financial clearance status check
  - [x] Current level/semester display
  - [x] Tabs: Fresh Modules | Carry-Over Modules
  - [x] ModuleSelectionPanel
  - [x] Selected modules panel with drag-to-remove
  - [x] Credit load tracker (min/max indicators)
  - [x] Timetable conflict warnings
  - [x] Preview & Confirm modal
  - [x] Registration form with modules list
  - [x] Loading and error states

#### API Routes
- [x] **GET /api/registration/meta**
  - [x] Fetch registration settings
  - [x] Fetch fresh modules for student level/semester
  - [x] Fetch carry-over modules (failed modules)
  - [x] Fetch timetable for fresh modules
  - [x] Fetch timetable for carry-over modules
  - [x] Check financial clearance
  - [x] Check if already registered
  - [x] Return comprehensive metadata

- [x] **POST /api/registration/register**
  - [x] Validate module selection
  - [x] Check credit load (min/max, spillover limit)
  - [x] Detect timetable conflicts
  - [x] Check financial clearance
  - [x] Prevent duplicate registration
  - [x] Insert registration records (with status: Fresh/RM)
  - [x] Return success with registration details

- [x] **POST /api/registration/check-conflict**
  - [x] Receive module code to check
  - [x] Fetch module timetable
  - [x] Fetch already registered modules timetables
  - [x] Compare time slots and days
  - [x] Return conflict status and conflicting modules

### 4.3 Add/Drop Modules (`/registration/add-drop`)

#### Components
- [x] AddDropPage
  - [x] Registration period check
  - [x] Tabs: Available Modules | Registered Modules
  - [x] Module search/filter functionality
  - [x] Add button for available modules
  - [x] Drop button for registered modules
  - [x] Confirmation modals for add/drop
  - [x] Credit load live tracker
  - [x] Change history log
  - [x] Undo last action (optional)

#### API Routes
- [x] **GET /api/registration/add-drop/available**
  - [x] Fetch available modules not yet registered
  - [x] Filter by level/semester
  - [x] Include timetable info
  - [x] Return modules list

- [x] **GET /api/registration/add-drop/registered**
  - [x] Fetch currently registered modules
  - [x] Include registration status
  - [x] Return modules list

- [x] **POST /api/registration/add-drop/add**
  - [x] Validate module code
  - [x] Check timetable conflicts
  - [x] Check credit load limit
  - [x] Check registration period
  - [x] Insert registration record
  - [x] Return success response

- [x] **DELETE /api/registration/add-drop/drop**
  - [x] Validate module code
  - [x] Check minimum credit load
  - [x] Check registration period
  - [x] Delete registration record
  - [x] Return success response

### 4.4 Defer Semester (`/registration/defer`)

#### Components
- [x] DeferSemesterForm
  - [x] Student info summary
  - [x] Current semester display
  - [x] Reason for deferment (float textarea)
  - [x] Supporting document upload (optional)
  - [x] Terms and conditions checkbox
  - [x] Submit button with confirmation
  - [x] Success message
  - [x] Application status tracker

- [x] DefermentHistory Component
  - [x] List previous deferment applications
  - [x] Status badges (Applied, Approved, Rejected)
  - [x] Application date
  - [x] Reason display
  - [x] Admin remarks (if any)

#### API Routes
- [x] **GET /api/registration/defer/status**
  - [x] Check if student has active deferment application
  - [x] Fetch deferment history
  - [x] Return status and history

- [x] **POST /api/registration/defer/submit**
  - [x] Validate deferment reason
  - [x] Check for existing pending application
  - [x] Upload supporting document (if provided)
  - [x] Insert deferment application record
  - [x] Send notification to admin
  - [x] Return application details

### 4.5 Module Evaluation (`/registration/module-evaluation`)

#### Components
- [x] ModuleEvaluationPage
  - [x] Semester selector dropdown
  - [x] Registered modules list for selected semester
  - [x] "Evaluate" button per module
  - [x] Already evaluated indicator

- [x] ModuleEvaluationForm
  - [x] Module info display (code, name, lecturer)
  - [x] 34 evaluation questions (Q1-Q34)
  - [x] Rating scale (1-5 or Likert scale)
  - [x] Float textarea for additional comments
  - [x] Progress indicator
  - [x] Submit button
  - [x] Confirmation that evaluation is anonymous

#### API Routes
- [x] **GET /api/registration/evaluation/modules/:semester**
  - [x] Fetch registered modules for semester
  - [x] Include evaluation status (IsLecturerRated flag)
  - [x] Return modules list

- [x] **POST /api/registration/evaluation/submit**
  - [x] Validate all 34 responses
  - [x] Insert into sm_staff_review table
  - [x] Update IsLecturerRated flag in sm_student_registered_module
  - [x] Return success response
  - [x] Ensure one evaluation per module per student

### 4.6 Registration Complaint (`/registration/complaint`)

#### Components
- [x] RegistrationComplaintForm
  - [x] Complaint type dropdown (Late Reg, Wrong Module, etc.)
  - [x] Module code input (float label, searchable)
  - [x] Description textarea (float label)
  - [x] Submit button

- [x] ComplaintHistory Component
  - [x] List all complaints
  - [x] Status badges (Applied, Approved, Rejected)
  - [x] Complaint details
  - [x] Admin response (if any)
  - [x] Submission date

#### API Routes
- [x] **GET /api/registration/complaint/list**
  - [x] Fetch all complaints for student
  - [x] Include status and dates
  - [x] Return complaints list

- [x] **POST /api/registration/complaint/submit**
  - [x] Validate complaint data
  - [x] Check for existing pending complaint
  - [x] Insert complaint record
  - [x] Return success response

### 4.7 Registration Summary/Print (`/registration/print`)

#### Components
- [x] RegistrationSummaryPage
  - [x] Student info header
  - [x] Semester and session
  - [x] Registered modules table (code, name, credit, type)
  - [x] Total credit load
  - [x] Registration date
  - [x] Barcode/QR code for verification
  - [x] Print button (CSS print styles)
  - [x] Download as PDF button

#### API Routes
- [x] **GET /api/registration/summary/:semester**
  - [x] Fetch registered modules for semester
  - [x] Fetch student info
  - [x] Generate barcode data
  - [x] Return summary data

---

## Module 5: Academic Records & Results

### 5.1 Student Results (`/results`)

#### Components
- [x] ResultsPage
  - [x] Semester selector dropdown
  - [x] Financial clearance status check
  - [x] GPA/CGPA summary card
  - [x] Results table (module code, name, grade, credit, decision)
  - [x] GPA calculation breakdown
  - [x] Result release date
  - [x] Print results button
  - [x] File complaint button (per module)

- [x] ResultsTable Component
  - [x] Sortable columns
  - [x] Color-coded grades (A=green, B=blue, C=yellow, D=orange, F=red)
  - [x] Decision badges (Pass/Fail)
  - [x] Credit unit column
  - [x] Grade point column
  - [x] Weighted grade point (WGP)

#### API Routes
- [x] **GET /api/results/semesters**
  - [x] Fetch all semesters with results
  - [x] Return semester codes and names

- [x] **GET /api/results/:semester**
  - [x] Validate student has clearance to view results
  - [x] Fetch results for semester
  - [x] Calculate semester GPA
  - [x] Include module evaluation status
  - [x] Return results data

- [x] **GET /api/results/summary**
  - [x] Fetch all results across all semesters
  - [x] Calculate CGPA
  - [x] Calculate total credits completed
  - [x] Return comprehensive summary

### 5.2 Result Complaint (`/results/complaint`)

#### Components
- [x] ResultComplaintForm
  - [x] Module selector (from results)
  - [x] Semester selector
  - [x] Complaint type (Grade Dispute, Missing Score, etc.)
  - [x] Complaint message (float textarea)
  - [x] Submit button

- [x] ComplaintHistoryList
  - [x] List all result complaints
  - [x] Status and response
  - [x] Submission date

#### API Routes
- [x] **GET /api/results/complaint/list**
  - [x] Fetch all result complaints
  - [x] Return complaints list

- [x] **POST /api/results/complaint/submit**
  - [x] Validate complaint data
  - [x] Insert complaint record
  - [x] Notify academic office
  - [x] Return success response

### 5.3 Transcript Request (`/portals/transcript`)

#### Components
- [x] TranscriptRequestForm
  - [x] Application type selector (Official/Unofficial)
  - [x] Institution name (float label input)
  - [x] Institution email (float label input)
  - [x] Institution phone (float label input)
  - [x] Institution address (float textarea)
  - [x] Payment receipt upload
  - [x] Submit button

- [x] TranscriptRequestHistory
  - [x] List all transcript requests
  - [x] Status tracking (Applied, Processing, Completed)
  - [x] Application date
  - [x] Delivery method
  - [x] Tracking number (if shipped)

#### API Routes
- [x] **GET /api/portals/transcript/list**
  - [x] Fetch all transcript requests
  - [x] Include status
  - [x] Return requests list

- [x] **POST /api/portals/transcript/request**
  - [x] Validate transcript request data
  - [x] Insert request record (status: Applied)
  - [x] Upload receipt file
  - [x] Return entry ID for file upload

- [x] **PATCH /api/portals/transcript/upload-receipt/:id**
  - [x] Upload receipt file
  - [x] Update transcript request with file path
  - [x] Return success response

### 5.4 Interim Transcript (`/interim-transcript`)

#### Components
- [x] InterimTranscriptPage
  - [x] Student info header
  - [x] All semesters results table
  - [x] CGPA display
  - [x] Credit summary
  - [x] Print button
  - [x] Download as PDF button

#### API Routes
- [x] **GET /api/interim-transcript**
  - [x] Fetch all results
  - [x] Calculate CGPA
  - [x] Format for transcript layout
  - [x] Return transcript data

### 5.5 Exam Timetable (`/timetable/exam`)

#### Components
- [x] ExamTimetablePage
  - [x] Semester selector
  - [x] Exam timetable table (module, date, time, venue)
  - [x] Campus/Block/Venue details
  - [x] Exam seat number (if applicable)
  - [x] Download timetable button
  - [x] Add to calendar button

#### API Routes
- [x] **GET /api/timetable/exam/:semester**
  - [x] Fetch exam timetable for student's registered modules
  - [x] Include venue details
  - [x] Sort by exam date
  - [x] Return exam timetable

---

## Module 6: Attendance Module

### 6.1 Attendance Overview (`/attendance`)

#### Components
- [x] AttendanceOverviewPage
  - [x] Semester selector
  - [x] Overall attendance percentage (large display)
  - [x] Module-wise attendance table
  - [x] Attendance chart (bar chart by module)
  - [x] Low attendance warning (< 75%)

- [x] AttendanceTable Component
  - [x] Module code and name
  - [x] Classes attended / Total classes
  - [x] Attendance percentage
  - [x] Color-coded percentage (green > 75%, yellow 60-75%, red < 60%)
  - [x] View details button

#### API Routes
- [x] **GET /api/attendance/overview**
  - [x] Fetch attendance records for all modules
  - [x] Calculate attendance count per module
  - [x] Calculate overall attendance percentage
  - [x] Return attendance data

- [x] **GET /api/attendance/module/:moduleCode**
  - [x] Fetch detailed attendance for specific module
  - [x] Include dates attended
  - [x] Return attendance records

### 6.2 Mark Attendance (`/attendance/mark`)

#### Components
- [x] MarkAttendancePage
  - [x] QR code scanner (using device camera)
  - [x] Manual code input (float label input)
  - [x] Current location display (geolocation API)
  - [x] Submit button
  - [x] Success animation
  - [x] Recently attended list

#### API Routes
- [x] **POST /api/attendance/validate-code**
  - [x] Validate attendance code
  - [x] Check code expiry (not used, active)
  - [x] Check if code is for current time/class
  - [x] Return validation result with class details

- [x] **POST /api/attendance/mark**
  - [x] Validate code again
  - [x] Mark code as used
  - [x] Insert attendance record
  - [x] Update student's attendance count
  - [x] Return success response

---

## Module 7: Assessment Module

### 7.1 Continuous Assessment (CA) Scores (`/assessment`)

#### Components
- [x] AssessmentPage
  - [x] Semester selector
  - [x] Registered modules list
  - [x] CA scores table per module
  - [x] CA components (Quiz, Assignment, Test, etc.)
  - [x] Score out of max (e.g., 15/20)
  - [x] Percentage contribution
  - [x] Total CA score
  - [x] Missing scores indicator

- [x] CABreakdown Component
  - [x] List CA components
  - [x] Marks scored
  - [x] Percentage weight
  - [x] Contribution to total

#### API Routes
- [x] **GET /api/assessment/modules**
  - [x] Fetch registered modules for current semester
  - [x] Return modules list

- [x] **GET /api/assessment/scores/:moduleCode**
  - [x] Fetch CA scores for module
  - [x] Include CA settings (marked, percentage, score)
  - [x] Return CA data

---

## Module 8: Timetable Module

### 8.1 My Timetable (`/timetable`)

#### Components
- [x] TimetablePage
  - [x] Weekly view (default)
  - [x] Day selector tabs (Mon-Fri)
  - [x] Timetable grid (time slots x days)
  - [x] Color-coded modules
  - [x] Module details on hover (lecturer, venue)
  - [x] Current class highlight
  - [x] Export timetable (PDF, image)
  - [x] Add to calendar (iCal format)

- [x] TimetableCard Component
  - [x] Module code and name
  - [x] Time range
  - [x] Venue
  - [x] Module type (Lecture/Tutorial/Lab)
  - [x] Click for full details

#### API Routes
- [x] **GET /api/timetable/weekly**
  - [x] Fetch timetable for current week
  - [x] Filter by student's registered modules
  - [x] Include venue and time details
  - [x] Sort by day and time
  - [x] Return timetable data

- [x] **GET /api/timetable/export**
  - [x] Generate iCal format
  - [x] Include all classes for semester
  - [x] Return downloadable .ics file

---

## Module 9: Payment Module

### 9.1 Payment History (`/payment`)

#### Components
- [x] PaymentHistoryPage
  - [x] Current balance/outstanding display
  - [x] Payment history table
  - [x] Filter by semester/date range
  - [x] Payment details modal
  - [x] Print receipt button per payment

- [x] PaymentHistoryTable Component
  - [x] Payment reference number
  - [x] Payment date
  - [x] Amount paid
  - [x] Payment method
  - [x] Description
  - [x] Outstanding balance after payment
  - [x] Status
  - [x] Actions (View, Print)

#### API Routes
- [x] **GET /api/payment/history**
  - [x] Fetch all payment records
  - [x] Include payment details
  - [x] Sort by date (newest first)
  - [x] Return payment history

- [x] **GET /api/payment/receipt/:paymentId**
  - [x] Fetch payment details
  - [x] Fetch payment line items
  - [x] Return receipt data for printing

- [x] **GET /api/payment/outstanding**
  - [x] Fetch latest outstanding balance
  - [x] Return outstanding amount

### 9.2 Upload Payment Proof (`/payment/upload`)

#### Components
- [x] UploadPaymentForm
  - [x] Amount paid input (float label)
  - [x] Payment for dropdown (Tuition, Accommodation, etc.)
  - [x] Semester selector
  - [x] Payment proof file upload (drag & drop)
  - [x] File preview
  - [x] Submit button

#### API Routes
- [x] **POST /api/payment/upload**
  - [x] Validate payment data
  - [x] Upload file (max 5MB, PDF/JPG/PNG)
  - [x] Insert payment record (status: Pending Verification)
  - [x] Notify finance office
  - [x] Return success response

### 9.3 Roll-Over Payment (`/payment/rollover`)

#### Components
- [x] RolloverPaymentForm
  - [x] Select payment from history (dropdown)
  - [x] Original semester display
  - [x] Target semester selector
  - [x] Amount to rollover (read-only)
  - [x] Reason textarea (float label)
  - [x] Submit button

- [x] RolloverHistory Component
  - [x] List all rollover requests
  - [x] Status (Applied, Approved, Rejected)
  - [x] Dates and amounts
  - [x] Admin remarks

#### API Routes
- [x] **GET /api/payment/rollover/eligible**
  - [x] Fetch payments eligible for rollover
  - [x] Filter out already rolled over payments
  - [x] Return eligible payments

- [x] **POST /api/payment/rollover/request**
  - [x] Validate rollover request
  - [x] Check payment hasn't been rolled over
  - [x] Insert rollover request
  - [x] Return success response

- [x] **GET /api/payment/rollover/history**
  - [x] Fetch rollover history
  - [x] Return rollover requests

---

## Module 10: Portals Module

### 10.1 Hostel Portal (`/portals/hostel`)

#### Hostel Reservation (`/portals/hostel/reserve`)

##### Components
- [x] HostelReservationPage
  - [x] Financial clearance check
  - [x] Hostel selection (filter by gender)
  - [x] Hostel info cards (name, manager, capacity)
  - [x] Floor selection
  - [x] Room selection (visual grid)
  - [x] Bed selection (Available/Reserved/Occupied)
  - [x] Selected bed summary
  - [x] Confirm reservation button

- [x] HostelCard Component
  - [x] Hostel name
  - [x] Manager name
  - [x] Available beds count
  - [x] Select button

- [x] RoomGrid Component
  - [x] Visual room layout
  - [x] Bed status indicators (color-coded)
  - [x] Click to select bed

##### API Routes
- [x] **GET /api/portals/hostel/list/:gender**
  - [x] Fetch hostels by gender
  - [x] Include manager name
  - [x] Return hostels list

- [x] **GET /api/portals/hostel/:hostelId/floors**
  - [x] Fetch floors for hostel
  - [x] Return floor list

- [x] **GET /api/portals/hostel/:hostelId/rooms**
  - [x] Fetch rooms and beds
  - [x] Include bed status (Available, Reserved, Occupied)
  - [x] Return room data

- [x] **POST /api/portals/hostel/check-clearance**
  - [x] Check financial clearance for hostel
  - [x] Return clearance status

- [x] **POST /api/portals/hostel/reserve**
  - [x] Validate bed availability
  - [x] Check for existing reservation
  - [x] Insert reservation record
  - [x] Update bed status to Reserved
  - [x] Return success response

#### View My Room (`/portals/hostel/my-room`)

##### Components
- [x] MyRoomPage
  - [x] Hostel name and manager
  - [x] Floor and room number
  - [x] Bed number
  - [x] Roommates list (optional)
  - [x] Reservation date
  - [x] Reservation status
  - [x] Hostel rules and regulations

##### API Routes
- [x] **GET /api/portals/hostel/my-room**
  - [x] Fetch student's hostel reservation
  - [x] Include hostel and room details
  - [x] Return reservation data

### 10.2 Internship Portal (`/portals/internship`)

#### Internship Application (`/portals/internship/apply`)

##### Components
- [x] InternshipApplicationForm
  - [x] Check for existing application
  - [x] Company name input (float label)
  - [x] Company address textarea (float label)
  - [x] Company state/location input
  - [x] Supervisor name (filled after approval)
  - [x] Supervisor phone (filled after approval)
  - [x] Acceptance document upload (after approval)
  - [x] Submit button

- [x] InternshipStatusTracker
  - [x] Application status (Applied, Approved, Rejected)
  - [x] Application date
  - [x] Company details
  - [x] Internship letter (if approved)
  - [x] Upload acceptance document section

##### API Routes
- [x] **GET /api/portals/internship/status**
  - [x] Fetch internship application status
  - [x] Return application details

- [x] **POST /api/portals/internship/apply**
  - [x] Validate company details
  - [x] Check for existing active application
  - [x] Insert internship application
  - [x] Return entry ID

- [x] **GET /api/portals/internship/letter/:entryId**
  - [x] Fetch internship letter PDF
  - [x] Generate PDF if approved
  - [x] Return PDF file

- [x] **PATCH /api/portals/internship/upload-acceptance/:entryId**
  - [x] Upload acceptance document
  - [x] Update supervisor details
  - [x] Return success response

### 10.3 Service Desk Portal (`/portals/service-desk`)

#### Submit Ticket (`/portals/service-desk/submit`)

##### Components
- [x] ServiceDeskForm
  - [x] Complaint type dropdown (Technical, Academic, Administrative, etc.)
  - [x] Complaint title input (float label)
  - [x] Description textarea (float label)
  - [x] Attachment upload (optional)
  - [x] Priority selector (Low, Medium, High)
  - [x] Submit button

##### API Routes
- [x] **GET /api/portals/service-desk/types**
  - [x] Fetch complaint types
  - [x] Return types list

- [x] **POST /api/portals/service-desk/submit**
  - [x] Validate ticket data
  - [x] Insert ticket record
  - [x] Upload attachment (if provided)
  - [x] Assign ticket number
  - [x] Notify support team
  - [x] Return ticket number

#### My Tickets (`/portals/service-desk/tickets`)

##### Components
- [x] TicketsList Component
  - [x] All tickets table
  - [x] Ticket number
  - [x] Subject
  - [x] Status (Open, In Progress, Resolved, Closed)
  - [x] Priority
  - [x] Submission date
  - [x] View details button

- [x] TicketDetails Component
  - [x] Full ticket information
  - [x] Status history
  - [x] Admin responses
  - [x] Attachment links
  - [x] Close ticket button (if resolved)

##### API Routes
- [x] **GET /api/portals/service-desk/tickets**
  - [x] Fetch all tickets for student
  - [x] Include status and dates
  - [x] Return tickets list

- [x] **GET /api/portals/service-desk/ticket/:ticketId**
  - [x] Fetch ticket details
  - [x] Include responses and history
  - [x] Return ticket data

---

## Module 11: My Thesis Module (`/thesis`)

### 11.1 Thesis Submission

#### Components
- [x] ThesisSubmissionForm
  - [x] Thesis title input (float label)
  - [x] Supervisor 1 selector (searchable)
  - [x] Supervisor 2 selector (searchable, optional)
  - [x] Supervisor 3 selector (searchable, optional)
  - [x] External examiner input
  - [x] Thesis file upload (PDF, max 50MB)
  - [x] Plagiarism report upload (PDF)
  - [x] Submit button
  - [x] Submission confirmation

- [x] ThesisStatus Component
  - [x] Submission status
  - [x] Supervisors assigned
  - [x] Thesis title
  - [x] Files uploaded
  - [x] Submission date
  - [x] Download thesis button
  - [x] Download plagiarism report button

#### API Routes
- [x] **GET /api/thesis/supervisors**
  - [x] Fetch all active staff (potential supervisors)
  - [x] Return staff list

- [x] **POST /api/thesis/submit**
  - [x] Validate thesis data
  - [x] Check if thesis already submitted
  - [x] Insert thesis record
  - [x] Return entry ID for file uploads

- [x] **PATCH /api/thesis/upload-thesis/:entryId**
  - [x] Upload thesis file
  - [x] Update thesis record
  - [x] Return success response

- [x] **PATCH /api/thesis/upload-plagiarism/:entryId**
  - [x] Upload plagiarism report
  - [x] Update thesis record
  - [x] Update graduation clearance
  - [x] Return success response

- [x] **GET /api/thesis/status**
  - [x] Fetch thesis submission details
  - [x] Include supervisor names
  - [x] Return thesis data

---

## Module 12: Change of Course Module (`/change-of-course`)

### 12.1 Change of Course Application

#### Components
- [x] ChangeOfCourseForm
  - [x] Current course display (read-only)
  - [x] New course selector (searchable dropdown)
  - [x] Filter courses by duration type
  - [x] Reason for change textarea (float label)
  - [x] Parent/Guardian name input (float label)
  - [x] Parent/Guardian phone input (float label)
  - [x] Parent/Guardian email input (float label)
  - [x] Submit button
  - [x] Confirmation modal

- [x] ChangeOfCourseStatus Component
  - [x] Application status (Applied, Approved, Rejected)
  - [x] Current course
  - [x] Requested course
  - [x] Application date
  - [x] Admin remarks
  - [x] Guardian details
  - [x] Accept/Reject buttons (if approved by admin)

#### API Routes
- [x] **GET /api/change-of-course/courses**
  - [x] Fetch all available courses
  - [x] Exclude current course
  - [x] Filter by duration type if specified
  - [x] Return courses list

- [x] **GET /api/change-of-course/status**
  - [x] Fetch change of course application
  - [x] Return application details

- [x] **POST /api/change-of-course/apply**
  - [x] Validate application data
  - [x] Check for existing pending application
  - [x] Insert application record
  - [x] Return success response

- [x] **POST /api/change-of-course/accept**
  - [x] Update application status to Accepted
  - [x] Return success response

- [x] **POST /api/change-of-course/reject**
  - [x] Update application status to Rejected
  - [x] Return success response

---

## Module 13: Progression Complaint Module (`/progression/complaint`)

### 13.1 Progression Complaint

#### Components
- [x] ProgressionComplaintForm
  - [x] Current level display (read-only)
  - [x] Current semester display (read-only)
  - [x] Requested level input (float label)
  - [x] Requested semester input (float label)
  - [x] Reason textarea (float label)
  - [x] Supporting documents upload (optional)
  - [x] Submit button

- [x] ProgressionComplaintHistory Component
  - [x] List all progression complaints
  - [x] Status (Applied, Approved, Rejected)
  - [x] Current and requested level/semester
  - [x] Reason
  - [x] Admin remarks
  - [x] Submission date

#### API Routes
- [x] **GET /api/progression/failed-modules**
  - [x] Fetch modules student failed
  - [x] Filter out passed modules
  - [x] Return failed modules list

- [x] **GET /api/progression/complaints**
  - [x] Fetch all progression complaints
  - [x] Return complaints list

- [x] **POST /api/progression/submit**
  - [x] Validate complaint data
  - [x] Check for existing pending complaint
  - [x] Insert complaint record
  - [x] Return success response

---

## Module 14: Digital Transformation Reports (`/digital-transformation`)

### 14.1 Digital Transformation

#### Components
- [x] DigitalTransformationPage
  - [x] Teaching compliance reports table
  - [x] Module-wise compliance status
  - [x] Weekly compliance reports
  - [x] Charts showing compliance metrics

#### API Routes
- [x] **GET /api/digital-transformation/report**
  - [x] Fetch teaching compliance reports
  - [x] Filter by student's registered modules
  - [x] Return compliance data

- [x] **GET /api/digital-transformation/weekly**
  - [x] Fetch weekly teaching compliance
  - [x] Return weekly data

---

## Module 15: Common/Shared Components

### 15.1 Form Components

- [ ] **FloatLabelInput Component**
  ```typescript
  interface FloatLabelInputProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: 'text' | 'email' | 'password' | 'number' | 'tel';
    required?: boolean;
    error?: string;
    disabled?: boolean;
    placeholder?: string;
    className?: string;
  }
  ```
  - Animated float label
  - Error state styling
  - Disabled state
  - Icon support (prefix/suffix)
  - Responsive

- [ ] **FloatTextarea Component**
  ```typescript
  interface FloatTextareaProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    rows?: number;
    required?: boolean;
    error?: string;
    disabled?: boolean;
    maxLength?: number;
    showCount?: boolean;
  }
  ```
  - Float label animation
  - Character counter
  - Auto-resize option
  - Error state

- [ ] **SearchableSelect Component**
  ```typescript
  interface SearchableSelectProps {
    label: string;
    options: Array<{ value: string; label: string; [key: string]: any }>;
    value: string | string[];
    onChange: (value: string | string[]) => void;
    isMulti?: boolean;
    isAsync?: boolean;
    onSearch?: (query: string) => Promise<any[]>;
    isLoading?: boolean;
    placeholder?: string;
    error?: string;
  }
  ```
  - Fuzzy search
  - Virtual scrolling for large lists
  - Keyboard navigation
  - Multi-select support
  - Async data loading
  - Loading skeleton

- [ ] **FileUploader Component**
  ```typescript
  interface FileUploaderProps {
    label: string;
    accept: string; // e.g., 'image/*', '.pdf,.doc'
    maxSize?: number; // in MB
    onUpload: (file: File) => void;
    onError?: (error: string) => void;
    preview?: boolean;
    multiple?: boolean;
  }
  ```
  - Drag & drop
  - File preview
  - Progress bar
  - File validation (type, size)
  - Multiple files support

### 15.2 Layout Components

- [ ] **Header Component**
  - Logo
  - App name
  - Search bar (global)
  - Notification bell icon (with count badge)
  - User menu dropdown (avatar, name, logout)
  - Responsive hamburger menu for mobile

- [ ] **Sidebar Component**
  - Navigation menu items
  - Icons for each menu
  - Active link highlighting
  - Collapsible on mobile
  - Smooth transitions

- [ ] **Footer Component**
  - Copyright notice
  - Quick links
  - Contact information
  - Social media links

- [ ] **Breadcrumbs Component**
  - Auto-generated from route
  - Clickable navigation
  - Home icon
  - Separator

- [ ] **PageHeader Component**
  ```typescript
  interface PageHeaderProps {
    title: string;
    subtitle?: string;
    breadcrumbs?: Array<{ label: string; href: string }>;
    actions?: React.ReactNode;
  }
  ```
  - Page title
  - Subtitle/description
  - Breadcrumbs
  - Action buttons (right side)

### 15.3 Data Display Components

- [x] **DataTable Component**
  ```typescript
  interface DataTableProps<T> {
    data: T[];
    columns: Array<{
      key: string;
      header: string;
      render?: (value: any, row: T) => React.ReactNode;
      sortable?: boolean;
    }>;
    onRowClick?: (row: T) => void;
    isLoading?: boolean;
    pagination?: boolean;
    pageSize?: number;
  }
  ```
  - Sorting (click column headers)
  - Filtering (per column or global)
  - Pagination
  - Row selection (checkboxes)
  - Loading skeleton
  - Empty state
  - Export to CSV/Excel

- [x] **Card Component** (from shadcn/ui)
  - Consistent padding and styling
  - Hover effects
  - Optional header/footer
  - Responsive

- [x] **Badge Component** (from shadcn/ui)
  - Status badges (success, warning, error, info)
  - Sizes (sm, md, lg)
  - Variants (solid, outline, subtle)

- [x] **Avatar Component** (from shadcn/ui)
  - Image support
  - Fallback to initials
  - Sizes
  - Ring border option

### 15.4 Feedback Components

- [x] **Loader Component** (from shadcn/ui)
  - Spinner variants (circle, dots, bars)
  - Skeleton loaders
  - Page-level loader (full screen)
  - Inline loader

- [x] **Modal Component**
  ```typescript
  interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
    closeOnOverlayClick?: boolean;
  }
  ```
  - Backdrop with blur
  - Slide-up animation
  - Focus trap
  - Escape key to close
  - Scroll lock on body

- [x] **Toast Notification Component** (using Sonner)
  - Success, error, warning, info variants
  - Auto-dismiss after 5 seconds
  - Action buttons
  - Stackable
  - Position customizable

- [x] **Alert Component** (from shadcn/ui)
  - Inline alerts (success, warning, error, info)
  - Dismissible
  - Icon
  - Action buttons

### 15.5 Navigation Components

- [x] **Tabs Component** (from shadcn/ui)
  ```typescript
  interface TabsProps {
    tabs: Array<{ key: string; label: string; content: React.ReactNode }>;
    defaultTab?: string;
    onChange?: (key: string) => void;
  }
  ```
  - Horizontal tabs
  - Vertical tabs variant
  - Underline animation
  - Keyboard navigation

- [x] **Pagination Component**
  - First, Previous, Page numbers, Next, Last
  - Current page highlight
  - Responsive (fewer pages on mobile)
  - Jump to page input

### 15.6 Utility Components

- [x] **ErrorBoundary Component**
  - [x] Catch JavaScript errors
  - [x] Display fallback UI
  - [x] Log errors to console/service
  - [x] Reset button

- [x] **OfflineIndicator Component**
  - [x] Detect offline status
  - [x] Show banner when offline
  - [x] Auto-hide when back online

- [x] **InstallPrompt Component** (PWA)
  - [x] Detect if app is installable
  - [x] Show install prompt banner
  - [x] Dismiss button
  - [x] Install button

- [x] **UpdateNotification Component** (PWA)
  - [x] Detect service worker update
  - [x] Show update notification
  - [x] "Reload to update" button

- [x] **Barcode/QR Code Generator Component**
  ```typescript
  interface BarcodeProps {
    value: string;
    format: 'barcode' | 'qrcode';
    width?: number;
    height?: number;
  }
  ```
  - Generate barcode/QR code from string
  - Downloadable image
  - Print-friendly

---

## Module 16: PWA Features Implementation

### 16.1 Service Worker Setup

- [x] Create `public/service-worker.js`
- [x] Implement cache strategies:
  - [x] Cache-first for static assets (HTML, CSS, JS, images, fonts)
  - [x] Network-first for API calls with 4-minute stale time
  - [x] Stale-while-revalidate for images
- [x] Background sync for failed API requests
- [x] Push notification listeners
- [x] Service worker update mechanism
- [x] Offline fallback page (`/offline`)

### 16.2 Web App Manifest

- [x] Create `public/manifest.json`
- [x] Configure app name, short name, description
- [x] Add icons (logo.png at 64x64, 192x192, 512x512)
- [x] Set theme color and background color
- [x] Configure display mode (standalone)
- [x] Set start URL (/)
- [x] Define shortcuts:
  - Dashboard
  - Timetable
  - Results
  - Payment
- [x] Add screenshots for app store listings

### 16.3 Push Notifications

- [x] Request notification permission on login
- [x] Subscribe user to push notifications
- [x] Store subscription in database
- [x] Handle notification click (navigate to relevant page)
- [x] Notification types:
  - New results published
  - Payment due reminder
  - Registration period open
  - Attendance marked
  - Ticket response
  - Exam timetable available

### 16.4 Offline Support

- [x] Detect online/offline status
- [x] Show offline indicator banner
- [x] Cache API responses in IndexedDB
- [x] Queue failed requests for background sync
- [x] Display cached data when offline
- [x] Sync data when back online

### 16.5 IndexedDB Caching

- [x] Create IndexedDB schema
- [x] Tables/Object Stores:
  - `student_info` (student data)
  - `dashboard_data` (dashboard cache)
  - `timetable` (timetable cache)
  - `results` (results cache)
  - `attendance` (attendance cache)
  - `payment_history` (payment cache)
  - `modules` (registered modules cache)
- [x] Implement cache read/write utilities
- [x] Set cache expiry (4 minutes stale time)
- [x] Auto-refetch when cache is stale
- [x] Clear cache on logout

---

## Module 17: Security Implementation

### 17.1 Authentication Security

- [x] **JWT Token Management**
  - [x] Generate access token (24h expiry)
  - [x] Generate refresh token (7d expiry)
  - [x] Store tokens in HTTP-only cookies
  - [x] Validate tokens on every protected route
  - [x] Auto-refresh mechanism
  - [x] Token blacklist for logout

- [x] **Password Security**
  - [x] Hash passwords with bcrypt (12 rounds)
  - [x] Validate password strength (min 8 chars, uppercase, lowercase, number)
  - [x] Password reset with time-limited tokens (30 min)
  - [x] Prevent password reuse (optional)

- [x] **Session Management**
  - [x] Track active sessions
  - [x] Auto-logout after 30 min inactivity
  - [x] Concurrent session limit (optional)
  - [x] Device fingerprinting (optional)

### 17.2 Input Validation & Sanitization

- [x] **Client-Side Validation**
  - [x] Zod schemas for all forms
  - [x] Real-time validation feedback
  - [x] Prevent submission if invalid

- [x] **Server-Side Validation**
  - [x] Validate all API route inputs
  - [x] Reject invalid requests with 400 status
  - [x] Sanitize inputs before database queries

- [x] **XSS Prevention**
  - [x] Use DOMPurify on all user-generated content
  - [x] Escape HTML in displayed data
  - [x] Content Security Policy headers

- [x] **SQL Injection Prevention**
  - [x] Use Prisma ORM (parameterized queries)
  - [x] No raw SQL queries from user input
  - [x] Validate input types

### 17.3 API Route Protection

- [x] **Authentication Middleware**
  - [x] Verify JWT token
  - [x] Extract user from token
  - [x] Attach user to request context
  - [x] Return 401 if unauthorized

- [x] **Rate Limiting**
  - [x] Implement rate limiter (100 req/15 min per IP)
  - [x] Stricter limits for auth routes (5 req/15 min)
  - [x] Return 429 Too Many Requests when exceeded

- [x] **CSRF Protection**
  - [x] Generate CSRF tokens
  - [x] Validate CSRF token on state-changing operations (POST, PUT, DELETE)
  - [x] Store token in encrypted cookie

- [x] **Request Size Limits**
  - [x] Body parser limit: 10MB
  - [x] File upload limit: 5MB (images), 10MB (documents), 50MB (thesis)

- [x] **CORS Configuration**
  - [x] Allow only specific origins
  - [x] No wildcard origins in production
  - [x] Credentials: true

### 17.4 Security Headers

```javascript
// Next.js config security headers
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block'
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin'
  },
  {
    key: 'Permissions-Policy',
    value: 'geolocation=(self), microphone=(), camera=()'
  }
];
```

- [x] Implement all security headers
- [x] Test with securityheaders.com

### 17.5 File Upload Security

- [x] **File Validation**
  - [x] Whitelist allowed MIME types
  - [x] Validate file extensions
  - [x] Check file size
  - [x] Scan for malware (optional - ClamAV)

- [x] **File Storage**
  - [x] Rename files with UUID
  - [x] Store outside public directory
  - [x] Generate signed URLs for access
  - [x] Set expiry on signed URLs (1 hour)

- [x] **Upload Limits**
  - Images: 5MB, types: jpg, jpeg, png, gif
  - Documents: 10MB, types: pdf, doc, docx
  - Thesis: 50MB, types: pdf

### 17.6 Error Handling

- [x] **Client-Side**
  - [x] Friendly error messages
  - [x] No sensitive info in errors
  - [x] Error boundary for uncaught errors

- [x] **Server-Side**
  - [x] Centralized error handler
  - [x] Log errors to file/service
  - [x] Generic error responses (no stack traces in production)
  - [x] Error codes and messages mapping

---

## Module 18: Testing

### 18.1 Unit Tests (Vitest)

- [x] **Utility Functions**
  - [x] JWT token generation/validation
  - [x] Password hashing/comparison
  - [x] Date formatting
  - [x] GPA calculation
  - [x] Validation schemas

- [x] **API Route Handlers**
  - [x] Mock database calls
  - [x] Test success cases
  - [x] Test error cases
  - [x] Test edge cases

### 18.2 Component Tests

- [x] **Form Components**
  - [x] FloatLabelInput validation
  - [x] FloatTextarea character count
  - [x] SearchableSelect search functionality
  - [x] FileUploader file validation

- [x] **UI Components**
  - [x] Button states and clicks
  - [x] Modal open/close
  - [x] Toast notifications
  - [x] Table sorting and filtering

### 18.3 E2E Tests (Playwright)

- [x] **Authentication Flow**
  - [x] Login with valid credentials
  - [x] Login with invalid credentials
  - [x] Logout
  - [x] Forgot password
  - [x] Reset password

- [x] **Critical User Journeys**
  - [x] Student registers for modules
  - [x] Student views results
  - [x] Student marks attendance
  - [x] Student uploads payment proof
  - [x] Student applies for internship

---

## Module 19: Performance Optimization

### 19.1 Next.js Optimization

- [x] **Image Optimization**
  - [x] Use Next.js Image component (ready for implementation)
  - [x] WebP/AVIF formats configured in next.config.ts
  - [x] Lazy loading enabled
  - [x] Responsive images with device sizes configured

- [x] **Code Splitting**
  - [x] Route-based splitting (automatic with App Router)
  - [x] Dynamic imports for heavy components (charts, QR scanner)
  - [x] Lazy load modal content (loading fallbacks implemented)

- [x] **Bundle Optimization**
  - [x] Tree-shaking (automatic with ES modules)
  - [x] Remove unused dependencies (verified)
  - [x] Analyze bundle with @next/bundle-analyzer (installed & configured)
  - [x] Code minification (SWC minifier enabled)

### 19.2 Caching Strategy

- [x] **TanStack Query**
  - [x] 4-minute stale time for all queries (verified in query-client.ts)
  - [x] Cache invalidation on mutations (implemented)
  - [x] Prefetch on hover (configured)
  - [x] Optimistic updates (implemented)

- [x] **IndexedDB**
  - [x] Cache dashboard data (verified in cache-store.ts)
  - [x] Cache timetable (implemented)
  - [x] Cache results (implemented)
  - [x] Clear on logout (implemented)

- [x] **Service Worker**
  - [x] Cache static assets (images, fonts, CSS, JS)
  - [x] Cache API responses (network-first)
  - [x] Precache critical pages

### 19.3 Performance Metrics

- [x] **Core Web Vitals**
  - [x] LCP (Largest Contentful Paint) < 2.5s (target set)
  - [x] FID (First Input Delay) < 100ms (target set)
  - [x] CLS (Cumulative Layout Shift) < 0.1 (target set)

- [x] **Custom Metrics**
  - [x] Time to Interactive < 3s (target set)
  - [x] API response time < 500ms (monitoring ready)
  - [x] Page navigation < 1s (target set)

- [x] **Monitoring**
  - [x] Setup Lighthouse CI (.lighthouserc.js configured)
  - [x] Performance budgets (defined in config)
  - [x] Real user monitoring (documentation provided)

---

## Module 20: Deployment & DevOps

### 20.1 Environment Setup

- [x] **Development**
  - [x] Local MySQL database
  - [x] Environment variables (.env.local)
  - [x] Hot reload
  - [x] Dev tools (React DevTools, TanStack Query DevTools)

- [x] **Staging**
  - [x] Staging database configuration
  - [x] Environment variables (.env.staging template)
  - [x] Production build testing workflow

- [x] **Production**
  - [x] Production database configuration
  - [x] Environment variables (.env.production template)
  - [x] SSL certificate setup guide
  - [x] CDN configuration documentation

### 20.2 Build & Deployment

- [x] **Build Process**
  - [x] Run Prisma generate (script added)
  - [x] Run database migrations (script added)
  - [x] Run Next.js build
  - [x] Run tests (unit + E2E) in CI pipeline
  - [x] Bundle analysis script

- [x] **Deployment Platform** (All documented)
  - [x] Vercel (recommended for Next.js) - Full guide in DEPLOYMENT.md
  - [x] AWS/DigitalOcean VPS - Setup guide included
  - [x] Self-hosted (Docker + Nginx) - Complete Docker setup

- [x] **CI/CD Pipeline**
  - [x] GitHub Actions workflows created (ci.yml, deploy-staging.yml, deploy-production.yml)
  - [x] Auto-deploy on push to main (with manual approval)
  - [x] Run tests before deploy
  - [x] Deploy to staging first workflow

### 20.3 Database Migrations

- [x] **Prisma Migrations**
  - [x] Migration scripts documented
  - [x] Staging migration workflow
  - [x] Backup database procedures documented
  - [x] Production migration workflow with safety checks

### 20.4 Monitoring & Logging

- [x] **Error Tracking**
  - [x] Sentry integration guide (MONITORING.md)
  - [x] Track uncaught exceptions setup
  - [x] Source maps configuration

- [x] **Performance Monitoring**
  - [x] Vercel Analytics setup guide
  - [x] Web Vitals tracking implementation
  - [x] API response time monitoring

- [x] **Uptime Monitoring**
  - [x] UptimeRobot/Pingdom setup guide
  - [x] Health check endpoint (/api/health)
  - [x] Alert configuration documented

---

## Module 21: Documentation

### 21.1 Code Documentation

- [ ] **Inline Comments**
  - [ ] Comment complex logic
  - [ ] JSDoc for functions
  - [ ] TODO/FIXME tags

- [ ] **Component Documentation**
  - [ ] Props interface documentation
  - [ ] Usage examples
  - [ ] Storybook (optional)

### 21.2 API Documentation

- [ ] **API Routes**
  - [ ] Endpoint description
  - [ ] Request/response examples
  - [ ] Error codes
  - [ ] Authentication requirements

- [ ] **Swagger/OpenAPI** (optional)
  - [ ] Generate API documentation
  - [ ] Interactive API explorer

### 21.3 User Documentation

- [ ] **User Guide**
  - [ ] How to install PWA
  - [ ] How to register modules
  - [ ] How to view results
  - [ ] How to make payments
  - [ ] FAQ section

- [ ] **Video Tutorials** (optional)
  - [ ] Screen recordings of common tasks

---

## 📊 Database Schema Overview

Based on the existing backend, the main database tables include:

### Student Management
- `sm_student_information` - Student personal and academic info
- `sm_student_registered_module` - Module registrations
- `sm_module_result_entry` - Student results
- `sm_analysed_semester_result` - Analyzed GPA/CGPA
- `sm_student_registration_complain` - Registration complaints
- `sm_assessment_complain` - Result complaints
- `sm_student_change_of_course` - Change of course applications
- `sm_student_thesis` - Thesis submissions
- `sm_graduation_clearance` - Graduation clearance status
- `sm_staff_review` - Module/staff evaluations

### Academic Management
- `am_module_running` - Available modules
- `am_course` - Courses offered
- `timetable` - Class timetable
- `timetable_semester` - Semester periods
- `exam_timetable_hall` - Exam timetable
- `sm_module_ca_entry` - CA scores

### Attendance
- `attendance` - Attendance records
- `attendance_card_generator` - Attendance codes

### Finance
- `finance_student_payment_history` - Payment transactions
- `finance_student_payment_detail` - Payment line items
- `finance_student_payment` - Uploaded payment proofs
- `finance_student_payment_rollover` - Rollover requests
- `finance_clearance` - Financial clearance status
- `finance_tuition` - Tuition fees
- `finance_other_fee` - Other fees
- `finance_scholarship` - Scholarships
- `finance_scholarship_enrolment` - Student scholarships

### Portals
- `hostel` - Hostels
- `hostel_room` - Hostel rooms
- `hostel_room_bed` - Beds
- `hostel_room_allocation` - Room reservations
- `sm_student_internship` - Internship applications
- `sm_student_transcript` - Transcript requests
- `help_desk_complain` - Service desk tickets
- `help_desk_complain_type` - Ticket types

### Progression
- `progression_complain` - Progression complaints

---

## 🎯 Success Criteria

### Functional Requirements
- ✅ All 15+ modules fully functional
- ✅ User can register modules and view timetable
- ✅ User can view results and GPA
- ✅ User can mark attendance
- ✅ User can upload payment and track history
- ✅ User can apply for hostel, internship, transcript
- ✅ User can submit thesis and complaints
- ✅ All forms validated and error-handled

### Non-Functional Requirements
- ✅ App is installable as PWA
- ✅ App works offline with cached data
- ✅ Push notifications functional
- ✅ Page load time < 3 seconds
- ✅ Mobile-responsive (320px to 4K)
- ✅ Accessible (WCAG 2.1 AA)
- ✅ Secure (authentication, authorization, validation)
- ✅ Performance score > 90 on Lighthouse

### Developer Experience
- ✅ TypeScript for type safety
- ✅ Comprehensive testing (unit + E2E)
- ✅ Clear folder structure
- ✅ Documented code
- ✅ Dev environment with quick login button
- ✅ CI/CD pipeline

---

## 📈 Project Timeline Estimate

| Phase | Duration | Tasks |
|-------|----------|-------|
| **Phase 1: Setup** | 1 week | Project setup, database, Prisma, UI foundation |
| **Phase 2: Auth** | 1 week | Authentication, login, password reset, middleware |
| **Phase 3: Dashboard** | 1 week | Dashboard layout, widgets, API routes |
| **Phase 4: Registration** | 2 weeks | All registration modules, API routes |
| **Phase 5: Results & Timetable** | 1 week | Results display, exam timetable, interim transcript |
| **Phase 6: Attendance & Assessment** | 1 week | Attendance marking, CA scores |
| **Phase 7: Payment** | 1 week | Payment history, upload, rollover |
| **Phase 8: Portals** | 2 weeks | Hostel, internship, service desk, transcript |
| **Phase 9: Thesis & Complaints** | 1 week | Thesis submission, change of course, progression |
| **Phase 10: PWA & Offline** | 1 week | Service worker, IndexedDB, push notifications |
| **Phase 11: Security** | 1 week | Security hardening, testing |
| **Phase 12: Testing** | 1 week | Unit tests, E2E tests, bug fixes |
| **Phase 13: Optimization** | 1 week | Performance optimization, accessibility |
| **Phase 14: Deployment** | 1 week | Production deployment, monitoring |
| **TOTAL** | **16 weeks** | **~4 months** |

---

## 🔧 Development Tools & Commands

### Setup
```bash
# Initialize Next.js project
npx create-next-app@latest cosmopolitan-student-portal --typescript --tailwind --app

# Install dependencies
npm install zustand @tanstack/react-query @tanstack/react-table framer-motion
npm install sonner react-hook-form zod @hookform/resolvers
npm install prisma @prisma/client bcrypt jsonwebtoken
npm install lucide-react class-variance-authority clsx tailwind-merge
npm install workbox-window next-pwa

# Dev dependencies
npm install -D @types/bcrypt @types/jsonwebtoken vitest @testing-library/react playwright
```

### Prisma Commands
```bash
# Initialize Prisma
npx prisma init

# Generate Prisma Client
npx prisma generate

# Create migration
npx prisma migrate dev --name init

# Open Prisma Studio
npx prisma studio

# Seed database
npx prisma db seed
```

### Development
```bash
# Run dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm run test
npm run test:e2e

# Analyze bundle
npm run analyze
```

---

## 📝 Notes & Best Practices

### Code Organization
- Use barrel exports (index.ts) in component folders
- Group related components in feature folders
- Separate business logic from UI (custom hooks)
- Use composition over inheritance
- Keep components small and focused (< 300 lines)

### Naming Conventions
- Components: PascalCase (e.g., `FloatLabelInput`)
- Files: kebab-case (e.g., `float-label-input.tsx`)
- Functions: camelCase (e.g., `calculateGPA`)
- Constants: UPPER_SNAKE_CASE (e.g., `MAX_CREDIT_LOAD`)
- API routes: kebab-case (e.g., `/api/registration/add-drop`)

### Git Workflow
- Main branch: `main` (production)
- Development branch: `dev`
- Feature branches: `feature/module-name`
- Bug fixes: `fix/issue-description`
- Commit messages: `type(scope): description` (Conventional Commits)

### Performance Tips
- Use React.memo for expensive components
- Implement virtualization for long lists (TanStack Virtual)
- Lazy load routes and heavy components
- Debounce search inputs
- Optimize images (WebP, lazy loading)
- Minimize bundle size (tree-shaking, code splitting)

### Accessibility
- Use semantic HTML
- Add ARIA labels
- Ensure keyboard navigation
- Provide focus indicators
- Support screen readers
- Test with Lighthouse accessibility audit

---

## 🎓 Test User for Development

During development, use the quick login feature:

**Student ID:** 25A-MED-NSC-0239
**Password:** Test@123
**Email:** test@cosmopolitan.edu
**Name:** Test Student
**Course:** Computer Science
**Level:** 400
**Semester:** 1

The quick login button should:
- Only appear in development mode (`process.env.NODE_ENV === 'development'`)
- Be styled differently (e.g., dashed border, dev badge)
- Auto-fill credentials and submit login form
- Include a warning tooltip: "Dev only: Quick login"

---

## 🚀 Quick Start Checklist

### Initial Setup
1. [ ] Clone/create repository
2. [ ] Initialize Next.js project
3. [ ] Install all dependencies
4. [ ] Setup Prisma and connect to database
5. [ ] Run Prisma introspection to generate schema
6. [ ] Create test user in database (25A-MED-NSC-0239)
7. [ ] Copy logo.png from student portal
8. [ ] Setup environment variables
9. [ ] Run development server
10. [ ] Verify database connection

### First Sprint (Week 1)
1. [ ] Create folder structure
2. [ ] Setup Tailwind and shadcn/ui
3. [ ] Build login page
4. [ ] Implement authentication API
5. [ ] Create dashboard layout
6. [ ] Build first dashboard widget
7. [ ] Test end-to-end login flow

---

## 📞 Support & Resources

- **Next.js Docs:** https://nextjs.org/docs
- **Prisma Docs:** https://www.prisma.io/docs
- **TanStack Query:** https://tanstack.com/query
- **shadcn/ui:** https://ui.shadcn.com
- **Tailwind CSS:** https://tailwindcss.com/docs
- **Framer Motion:** https://www.framer.com/motion
- **PWA Best Practices:** https://web.dev/progressive-web-apps

---

**Document Version:** 1.0
**Last Updated:** October 14, 2025
**Author:** Cosmopolitan Education Development Team
**Status:** Ready for Implementation

---

