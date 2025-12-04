# Phase 6: API Routes Map

## Attendance Module API Routes

```
/api/attendance/
│
├── overview (GET)
│   └── Purpose: Get overall attendance statistics
│   └── Auth: Required (JWT)
│   └── Response: Overall percentage, total attended/classes, per-module breakdown
│   └── File: src/app/api/attendance/overview/route.ts
│
├── module/[moduleCode] (GET)
│   └── Purpose: Get detailed attendance for specific module
│   └── Auth: Required (JWT)
│   └── Params: moduleCode (e.g., CS101)
│   └── Response: Class dates, attendance status, summary stats
│   └── File: src/app/api/attendance/module/[moduleCode]/route.ts
│
├── validate-code (POST)
│   └── Purpose: Validate attendance code before marking
│   └── Auth: Required (JWT)
│   └── Body: { code: string, location?: {...} }
│   └── Response: Validation result with class details
│   └── File: src/app/api/attendance/validate-code/route.ts
│
└── mark (POST)
    └── Purpose: Mark attendance using valid code
    └── Auth: Required (JWT)
    └── Body: { code: string, location?: {...} }
    └── Response: Success status with attendance details
    └── File: src/app/api/attendance/mark/route.ts
```

---

## Assessment Module API Routes

```
/api/assessment/
│
├── modules (GET)
│   └── Purpose: Get list of registered modules
│   └── Auth: Required (JWT)
│   └── Query: semester (optional)
│   └── Response: Array of modules with details
│   └── File: src/app/api/assessment/modules/route.ts
│
└── scores/[moduleCode] (GET)
    └── Purpose: Get CA scores for specific module
    └── Auth: Required (JWT)
    └── Params: moduleCode (e.g., CS101)
    └── Response: CA components, scores, total percentage
    └── File: src/app/api/assessment/scores/[moduleCode]/route.ts
```

---

## Request/Response Flow

### Attendance Overview Flow

```
Client Request
    ↓
GET /api/attendance/overview
    ↓
JWT Authentication ✓
    ↓
Extract Student ID
    ↓
Query: sm_student (get semester)
    ↓
Query: attendance (get all records)
    ↓
Query: sm_student_registered_module
    ↓
Query: am_module_running (module details)
    ↓
Calculate: attendance percentages
    ↓
Response: {
  overallPercentage,
  totalAttended,
  totalClasses,
  modules: [...],
  semester
}
```

### Mark Attendance Flow

```
Client Request
    ↓
POST /api/attendance/mark
Body: { code: "ABC123" }
    ↓
JWT Authentication ✓
    ↓
Validate: Request body (Zod)
    ↓
Check: Code exists in attendance_card_generator
    ↓
Check: Code not already used (IsUsed = 0)
    ↓
Check: Code within time window (±24 hours)
    ↓
Check: Student registered for module
    ↓
Check: No duplicate attendance for class
    ↓
Transaction START
    ├─ Update: attendance_card_generator (IsUsed = 1)
    └─ Insert: attendance (new record)
Transaction COMMIT
    ↓
Response: {
  success: true,
  message: "Attendance marked",
  attendance: {...}
}
```

### Get CA Scores Flow

```
Client Request
    ↓
GET /api/assessment/scores/CS101
    ↓
JWT Authentication ✓
    ↓
Extract: Student ID, Module Code
    ↓
Query: sm_student (get semester)
    ↓
Query: am_module_running (module details)
    ↓
Query: sm_module_ca_settings (CA components)
    ↓
Query: sm_module_ca_entry (student scores)
    ↓
Calculate: contributions and totals
    ↓
Response: {
  moduleCode,
  moduleName,
  totalCAScore,
  totalCAPercentage,
  components: [...]
}
```

---

## Authentication Flow

All routes use the same authentication pattern:

```
1. Client sends request with cookies
   └── Cookie: accessToken=<JWT>

2. Server: getStudentId(request)
   ├── Extract token from cookies
   ├── Verify token signature
   ├── Check token expiry
   └── Extract studentId from payload

3. Success: Continue with request
   └── studentId available for queries

4. Failure: Throw authentication error
   └── Return 401 Unauthorized
```

---

## Error Handling Flow

```
Try
  ├── Authentication check
  ├── Input validation
  ├── Business logic
  ├── Database queries
  └── Response formatting
      ↓
Catch (error)
  ├── Is ApiError? → Return custom error
  ├── Is Prisma error? → Return database error
  ├── Is generic Error? → Return internal error
  └── Unknown → Return generic error
      ↓
Response
  {
    success: false,
    error: {
      type: "ERROR_TYPE",
      message: "User-friendly message"
    },
    timestamp: "ISO 8601 date"
  }
```

---

## Database Query Patterns

### Pattern 1: Single Record Query
```typescript
const student = await prisma.sm_student.findFirst({
  where: { StudentID: studentId },
  select: { StudentSemester: true }
});
```

### Pattern 2: List Query with Filter
```typescript
const modules = await prisma.sm_student_registered_module.findMany({
  where: {
    StudentID: studentId,
    SemesterCode: semesterCode
  }
});
```

### Pattern 3: Aggregation Query
```typescript
const count = await prisma.attendance.count({
  where: {
    StudentID: studentId,
    ModuleCode: moduleCode
  }
});
```

### Pattern 4: Transaction
```typescript
await prisma.$transaction(async (tx) => {
  await tx.attendance_card_generator.update({...});
  await tx.attendance.create({...});
});
```

---

## Validation Schemas

### Attendance Code Validation
```typescript
{
  code: string (min: 4, max: 100),
  location: {
    latitude: number (-90 to 90),
    longitude: number (-180 to 180)
  } // Optional
}
```

### Module Query Validation
```typescript
{
  semester: string // Optional
}
```

---

## Response Type Structures

### Attendance Overview
```typescript
{
  overallPercentage: number,
  totalAttended: number,
  totalClasses: number,
  modules: [{
    moduleCode: string,
    moduleName: string,
    attended: number,
    total: number,
    percentage: number
  }],
  semester: string
}
```

### Module Attendance Details
```typescript
{
  moduleCode: string,
  moduleName: string,
  attendance: [{
    date: string,
    time: string,
    venue: string,
    marked: boolean
  }],
  attended: number,
  total: number,
  percentage: number
}
```

### Validate Code Response
```typescript
{
  valid: boolean,
  message: string,
  classDetails?: {
    moduleCode: string,
    moduleName: string,
    venue: string,
    time: string
  }
}
```

### Mark Attendance Response
```typescript
{
  success: boolean,
  message: string,
  attendance: {
    moduleCode: string,
    moduleName: string,
    date: string,
    time: string
  }
}
```

### Assessment Modules Response
```typescript
{
  modules: [{
    moduleCode: string,
    moduleName: string,
    creditUnit: number,
    lecturer: string,
    semester: string
  }]
}
```

### CA Scores Response
```typescript
{
  moduleCode: string,
  moduleName: string,
  totalCAScore: number,
  totalCAPercentage: number,
  components: [{
    name: string,
    score: number,
    maxScore: number,
    percentage: number,
    contribution: number,
    missing: boolean
  }]
}
```

---

## HTTP Status Codes Used

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful GET/POST request |
| 400 | Bad Request | Validation error, invalid input |
| 401 | Unauthorized | Missing or invalid JWT token |
| 404 | Not Found | Resource not found (module, semester, etc.) |
| 500 | Internal Server Error | Database error, unexpected error |

---

## Security Layers

```
Request
  ↓
Layer 1: HTTPS (in production)
  ↓
Layer 2: CORS validation
  ↓
Layer 3: JWT authentication
  ↓
Layer 4: Input validation (Zod)
  ↓
Layer 5: Authorization check
  ↓
Layer 6: SQL injection prevention (Prisma)
  ↓
Layer 7: XSS prevention
  ↓
Business Logic
```

---

## Performance Optimization Techniques

1. **Parallel Queries**
   ```typescript
   const [data1, data2, data3] = await Promise.all([
     query1(), query2(), query3()
   ]);
   ```

2. **Selective Field Fetching**
   ```typescript
   select: {
     field1: true,
     field2: true
     // Only fetch needed fields
   }
   ```

3. **Efficient Aggregations**
   ```typescript
   groupBy: ['ClassDate'],
   _count: { ClassDate: true }
   ```

4. **Connection Pooling**
   ```typescript
   // Prisma singleton pattern
   globalForPrisma.prisma ?? new PrismaClient()
   ```

---

## Testing Matrix

| Route | Method | Test Case | Expected |
|-------|--------|-----------|----------|
| /api/attendance/overview | GET | Valid JWT | 200 + data |
| /api/attendance/overview | GET | No JWT | 401 error |
| /api/attendance/module/CS101 | GET | Valid module | 200 + data |
| /api/attendance/module/XXX | GET | Invalid module | 404 error |
| /api/attendance/validate-code | POST | Valid code | 200 + valid |
| /api/attendance/validate-code | POST | Invalid code | 200 + invalid |
| /api/attendance/mark | POST | Valid code | 200 + success |
| /api/attendance/mark | POST | Used code | 400 error |
| /api/assessment/modules | GET | Valid JWT | 200 + modules |
| /api/assessment/scores/CS101 | GET | Valid module | 200 + scores |

---

## Utility Functions Index

### Attendance Utils (src/lib/attendance/utils.ts)

| Function | Purpose | Returns |
|----------|---------|---------|
| getStudentAttendance | Fetch attendance records | Records + semester |
| getRegisteredModules | Get registered modules | Module list |
| getModuleDetails | Get module info | Module details |
| calculateAttendancePercentage | Calculate % | Number |
| validateAttendanceCode | Validate code | Validation result |
| isStudentRegisteredForModule | Check registration | Boolean |
| hasStudentMarkedAttendance | Check duplicate | Boolean |
| markAttendanceRecord | Mark attendance | Attendance record |
| getModuleAttendanceStats | Get module stats | Stats object |

### Assessment Utils (src/lib/assessment/utils.ts)

| Function | Purpose | Returns |
|----------|---------|---------|
| getRegisteredModules | Get modules | Modules + semester |
| getStudentCAScores | Get CA scores | CA data |
| calculateTotalCA | Calculate total | Total CA |
| getModuleLecturer | Get lecturer | Lecturer name |

---

## File Structure Tree

```
src/
├── app/api/
│   ├── attendance/
│   │   ├── overview/
│   │   │   └── route.ts ...................... GET overall stats
│   │   ├── module/[moduleCode]/
│   │   │   └── route.ts ...................... GET module details
│   │   ├── validate-code/
│   │   │   └── route.ts ...................... POST validate code
│   │   └── mark/
│   │       └── route.ts ...................... POST mark attendance
│   └── assessment/
│       ├── modules/
│       │   └── route.ts ...................... GET module list
│       └── scores/[moduleCode]/
│           └── route.ts ...................... GET CA scores
├── lib/
│   ├── attendance/
│   │   └── utils.ts .......................... 9 utility functions
│   ├── assessment/
│   │   └── utils.ts .......................... 4 utility functions
│   └── validations/
│       ├── attendance.ts ..................... Zod schemas
│       └── assessment.ts ..................... Zod schemas
└── types/api/
    ├── attendance.ts ......................... Type definitions
    └── assessment.ts ......................... Type definitions
```

---

## Quick Command Reference

### Test with cURL

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test001@cosmopolitan.edu","password":"pass"}' \
  -c cookies.txt

# Attendance Overview
curl http://localhost:3000/api/attendance/overview -b cookies.txt | jq

# Module Attendance
curl http://localhost:3000/api/attendance/module/CS101 -b cookies.txt | jq

# Validate Code
curl -X POST http://localhost:3000/api/attendance/validate-code \
  -H "Content-Type: application/json" \
  -d '{"code":"ABC123"}' -b cookies.txt | jq

# Mark Attendance
curl -X POST http://localhost:3000/api/attendance/mark \
  -H "Content-Type: application/json" \
  -d '{"code":"ABC123"}' -b cookies.txt | jq

# Assessment Modules
curl http://localhost:3000/api/assessment/modules -b cookies.txt | jq

# CA Scores
curl http://localhost:3000/api/assessment/scores/CS101 -b cookies.txt | jq
```

---

**API Routes Map - Phase 6**
**Total Routes: 6**
**Status: Complete**
**Last Updated: October 14, 2025**
