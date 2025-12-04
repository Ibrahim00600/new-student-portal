# Assessment Module Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         PRESENTATION LAYER                       │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  /dashboard/assessment (Assessment Page)                  │  │
│  │  - Semester Selector                                      │  │
│  │  - Overall Statistics Cards                               │  │
│  │  - Performance Chart                                      │  │
│  │  - Module Cards (Expandable)                              │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              ↓ ↑                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  React Components                                         │  │
│  │  ┌────────────────┐  ┌────────────────┐  ┌────────────┐  │  │
│  │  │ ModuleCACard   │  │  CABreakdown   │  │   CAChart  │  │  │
│  │  └────────────────┘  └────────────────┘  └────────────┘  │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                        STATE MANAGEMENT                          │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  TanStack Query (React Query)                             │  │
│  │  - Data Fetching & Caching (4 min stale time)            │  │
│  │  - Automatic Refetching                                   │  │
│  │  - Loading States                                         │  │
│  │  - Error Handling                                         │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              ↓ ↑                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Custom Hooks (use-assessment.ts)                        │  │
│  │  - useCAPerformanceSummary()                              │  │
│  │  - useModuleCAScores()                                    │  │
│  │  - useCAStats()                                           │  │
│  │  - useCAPerformanceChart()                                │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                            API LAYER                             │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Next.js API Routes                                       │  │
│  │                                                            │  │
│  │  GET /api/assessment/modules                              │  │
│  │  - Fetch registered modules                               │  │
│  │  - Filter by semester                                     │  │
│  │                                                            │  │
│  │  GET /api/assessment/scores/:moduleCode                   │  │
│  │  - Fetch CA scores for specific module                    │  │
│  │  - Calculate contributions                                │  │
│  │                                                            │  │
│  │  GET /api/assessment/summary                              │  │
│  │  - Fetch comprehensive summary                            │  │
│  │  - Calculate statistics                                   │  │
│  │  - Aggregate all module data                              │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              ↓ ↑                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Middleware & Authentication                              │  │
│  │  - JWT Token Verification                                 │  │
│  │  - Extract Student ID                                     │  │
│  │  - Error Handling                                         │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                       BUSINESS LOGIC LAYER                       │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Assessment Utilities (lib/assessment/utils.ts)          │  │
│  │                                                            │  │
│  │  getRegisteredModules(studentId, semester)                │  │
│  │  - Query registered modules                               │  │
│  │  - Join with module details                               │  │
│  │                                                            │  │
│  │  getStudentCAScores(studentId, moduleCode)                │  │
│  │  - Query CA settings                                      │  │
│  │  - Query student scores                                   │  │
│  │  - Map scores to settings                                 │  │
│  │                                                            │  │
│  │  calculateTotalCA(components)                             │  │
│  │  - Sum all contributions                                  │  │
│  │  - Calculate percentages                                  │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                        DATA ACCESS LAYER                         │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  Prisma ORM                                               │  │
│  │  - Type-safe queries                                      │  │
│  │  - Connection pooling                                     │  │
│  │  - Query optimization                                     │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ ↑
┌─────────────────────────────────────────────────────────────────┐
│                         DATABASE LAYER                           │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  MySQL Database (cosmopolitanedu_db)                      │  │
│  │                                                            │  │
│  │  ┌─────────────────────┐  ┌──────────────────────────┐   │  │
│  │  │ sm_module_ca_       │  │ sm_module_ca_entry       │   │  │
│  │  │ settings            │  │ - EntryID (PK)           │   │  │
│  │  │ - EntryID (PK)      │  │ - StudentID              │   │  │
│  │  │ - CAName            │  │ - SettingsID (FK)        │   │  │
│  │  │ - CADescription     │  │ - CAScore                │   │  │
│  │  │ - ModuleCode        │  └──────────────────────────┘   │  │
│  │  │ - SemesterCode      │                                  │  │
│  │  │ - CAMarked          │  ┌──────────────────────────┐   │  │
│  │  │ - CAPerCon          │  │ sm_student_registered_   │   │  │
│  │  └─────────────────────┘  │ module                   │   │  │
│  │                            │ - EntryID (PK)           │   │  │
│  │  ┌─────────────────────┐  │ - StudentID              │   │  │
│  │  │ am_module_running   │  │ - ModuleCode             │   │  │
│  │  │ - EntryID (PK)      │  │ - SemesterCode           │   │  │
│  │  │ - ModuleCode        │  └──────────────────────────┘   │  │
│  │  │ - ModuleName        │                                  │  │
│  │  │ - CreditLoad        │  ┌──────────────────────────┐   │  │
│  │  └─────────────────────┘  │ sm_student_information   │   │  │
│  │                            │ - StudentID (PK)         │   │  │
│  │                            │ - FirstName              │   │  │
│  │                            │ - Surname                │   │  │
│  │                            │ - StudentSemester        │   │  │
│  │                            └──────────────────────────┘   │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

### Fetching CA Performance Summary

```
User Action (View Assessment Page)
    ↓
useCAPerformanceSummary() hook
    ↓
TanStack Query checks cache
    ↓ (cache miss or stale)
Fetch API: GET /api/assessment/summary
    ↓
API Route: summary/route.ts
    ↓
getStudentId(request) → JWT verification
    ↓
getRegisteredModules(studentId, semester)
    ↓
Prisma query: sm_student_registered_module
    ↓
Prisma query: am_module_running (join)
    ↓
For each module:
    ↓
    getStudentCAScores(studentId, moduleCode)
        ↓
        Prisma query: sm_student_information (semester)
        ↓
        Prisma query: sm_module_ca_settings
        ↓
        Prisma query: sm_module_ca_entry
        ↓
        Map scores to settings
        ↓
        Build components array
    ↓
    calculateTotalCA(components)
        ↓
        Sum contributions
        ↓
        Calculate percentages
    ↓
Calculate overall statistics
    ↓
Build summary object
    ↓
Return JSON response
    ↓
TanStack Query caches data
    ↓
React re-renders with new data
    ↓
Display on UI
```

## Component Hierarchy

```
AssessmentPage
├── Breadcrumbs
├── PageHeader
│   ├── Title & Description
│   └── Actions
│       ├── SemesterSelector (Select)
│       └── RefreshButton (Button)
├── ErrorState (if error)
├── MissingScoresAlert (if missing scores)
├── OverallStatistics
│   ├── StatCard (Overall Average)
│   ├── StatCard (Highest Score)
│   └── StatCard (Lowest Score)
├── CAPerformanceChart
│   ├── ChartHeader
│   ├── StatsSummary
│   ├── RadarChart (Recharts)
│   └── PerformanceInsights
├── ModuleCardsSection
│   ├── SectionHeader
│   ├── LoadingState (Skeletons)
│   ├── EmptyState (if no modules)
│   └── ModuleList
│       └── ModuleCACard (for each module)
│           ├── CardHeader
│           │   ├── ModuleInfo
│           │   ├── StatusBadge
│           │   ├── ScoreDisplay
│           │   ├── ProgressBar
│           │   └── MetaInfo
│           └── ExpandedContent (AnimatePresence)
│               └── CABreakdown
│                   ├── BreakdownHeader
│                   ├── OverallSummary
│                   └── ComponentsList
│                       └── ComponentCard (for each component)
│                           ├── ComponentHeader
│                           ├── ScoreDisplay
│                           ├── ProgressBar
│                           └── FeedbackSection
└── HelpSection
```

## Authentication Flow

```
┌─────────────┐
│   Client    │
│  (Browser)  │
└─────┬───────┘
      │
      │ 1. Login Request
      │ POST /api/auth/login
      │ { studentId, password }
      ↓
┌─────────────────────┐
│   Auth API Route    │
│  - Verify password  │
│  - Generate JWT     │
│  - Set HTTP cookie  │
└─────┬───────────────┘
      │
      │ 2. JWT Token in Cookie
      │ accessToken=eyJhbGc...
      ↓
┌─────────────┐
│   Client    │
│  (Stored)   │
└─────┬───────┘
      │
      │ 3. Assessment Request
      │ GET /api/assessment/summary
      │ Cookie: accessToken=eyJhbGc...
      ↓
┌─────────────────────┐
│ Assessment Route    │
│                     │
│ getStudentId(req)   │
│   ↓                 │
│ verifyToken(token)  │
│   ↓                 │
│ Extract studentId   │
│   ↓                 │
│ Query database      │
└─────┬───────────────┘
      │
      │ 4. Response with Data
      ↓
┌─────────────┐
│   Client    │
│  (Display)  │
└─────────────┘
```

## CA Calculation Algorithm

```
INPUT: Module CA Settings & Student Scores

STEP 1: Fetch CA Settings
settings = SELECT * FROM sm_module_ca_settings
           WHERE ModuleCode = 'CSC301'
           AND SemesterCode = '2024-1'

STEP 2: Fetch Student Scores
scores = SELECT * FROM sm_module_ca_entry
         WHERE StudentID = '25A-MED-NSC-0239'
         AND SettingsID IN (settings.EntryID)

STEP 3: Map Scores to Settings
components = []
FOR EACH setting IN settings:
    score = scores.find(s => s.SettingsID == setting.EntryID)
    IF score EXISTS:
        contribution = (score.CAScore / setting.CAMarked) × setting.CAPerCon
    ELSE:
        contribution = 0
        mark as missing
    END IF

    components.push({
        name: setting.CAName,
        score: score?.CAScore || 0,
        maxScore: setting.CAMarked,
        percentage: setting.CAPerCon,
        contribution: contribution,
        missing: !score
    })
END FOR

STEP 4: Calculate Total
totalCA = SUM(components.contribution)
totalPercentage = SUM(components.percentage)
percentage = (totalCA / totalPercentage) × 100

OUTPUT: {
    totalCAScore: totalCA,
    totalCAPercentage: totalPercentage,
    components: components
}
```

## Error Handling Flow

```
Try {
    ┌────────────────────────┐
    │  API Route Handler     │
    │  - Authenticate user   │
    │  - Validate input      │
    │  - Query database      │
    │  - Process data        │
    │  - Return response     │
    └────────────────────────┘
} Catch (error) {
    │
    ├─→ ApiError
    │   └─→ createErrorResponse(statusCode, type, message)
    │       └─→ JSON { success: false, error: {...} }
    │
    ├─→ PrismaError
    │   ├─→ P2002: Conflict (409)
    │   ├─→ P2025: Not Found (404)
    │   └─→ Other: Database Error (500)
    │
    └─→ Generic Error
        └─→ Internal Server Error (500)
}
    ↓
┌────────────────────────┐
│  Client Error Handler  │
│  - Display toast       │
│  - Show error message  │
│  - Offer retry button  │
└────────────────────────┘
```

## Performance Optimization

### Caching Strategy

```
Request 1 (t=0s):
    Client → API → Database → Process → Response → Cache (4 min TTL)
                                            ↓
                                        Display

Request 2 (t=30s):
    Client → Cache Hit → Display (No API call)

Request 3 (t=5min):
    Client → Cache Stale → Background Refetch → Update Cache
                   ↓
               Display (Old data while fetching)
```

### Database Query Optimization

```sql
-- Optimized: Select only needed fields
SELECT ModuleCode, ModuleName, CreditLoad
FROM am_module_running
WHERE ModuleCode IN ('CSC301', 'CSC302', 'CSC303');

-- Instead of:
SELECT * FROM am_module_running;
```

### Batch Processing

```typescript
// Efficient: Parallel fetching
const moduleScores = await Promise.all(
    modules.map(module => getStudentCAScores(studentId, module.code))
);

// Instead of: Sequential fetching
for (const module of modules) {
    const scores = await getStudentCAScores(studentId, module.code);
}
```

## Security Layers

```
┌─────────────────────────────────────┐
│  1. Network Layer                   │
│  - HTTPS encryption                 │
│  - CORS policy                      │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│  2. Authentication Layer            │
│  - JWT token verification           │
│  - HTTP-only cookies                │
│  - Token expiration                 │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│  3. Authorization Layer             │
│  - Student ID extraction            │
│  - Resource ownership check         │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│  4. Data Validation Layer           │
│  - Input sanitization               │
│  - Type checking                    │
│  - Parameter validation             │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│  5. Database Layer                  │
│  - Parameterized queries (Prisma)   │
│  - SQL injection prevention         │
│  - Connection security              │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│  6. Output Layer                    │
│  - XSS prevention (React escaping)  │
│  - Safe JSON serialization          │
└─────────────────────────────────────┘
```

---

## Technology Stack Layers

```
┌─────────────────────────────────────────────┐
│  Frontend Framework: Next.js 15 (React 19) │
├─────────────────────────────────────────────┤
│  Styling: Tailwind CSS 4 + shadcn/ui       │
├─────────────────────────────────────────────┤
│  State: Zustand + TanStack Query v5        │
├─────────────────────────────────────────────┤
│  Animations: Framer Motion                  │
├─────────────────────────────────────────────┤
│  Charts: Recharts                           │
├─────────────────────────────────────────────┤
│  Forms: React Hook Form + Zod              │
├─────────────────────────────────────────────┤
│  Icons: Lucide React                        │
├─────────────────────────────────────────────┤
│  Notifications: Sonner                      │
├─────────────────────────────────────────────┤
│  Database ORM: Prisma 6                     │
├─────────────────────────────────────────────┤
│  Database: MySQL                            │
├─────────────────────────────────────────────┤
│  Authentication: JWT (jsonwebtoken)         │
├─────────────────────────────────────────────┤
│  Type Safety: TypeScript 5                  │
└─────────────────────────────────────────────┘
```

---

**Last Updated**: October 14, 2025
