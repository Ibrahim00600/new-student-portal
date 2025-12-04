# Phase 6: Quick Reference Guide

## API Endpoints Overview

### Attendance Module

#### 1. GET `/api/attendance/overview`
Get overall attendance statistics for all registered modules.

**Response:**
- Overall attendance percentage
- Total classes attended/held
- Per-module breakdown
- Current semester

---

#### 2. GET `/api/attendance/module/[moduleCode]`
Get detailed attendance for a specific module.

**Response:**
- List of all class dates
- Which classes were attended
- Attendance summary statistics

---

#### 3. POST `/api/attendance/validate-code`
Validate an attendance code before marking.

**Body:**
```json
{
  "code": "ATTENDANCE_CODE"
}
```

**Response:**
- Validation result
- Class details if valid

---

#### 4. POST `/api/attendance/mark`
Mark attendance using a valid code.

**Body:**
```json
{
  "code": "ATTENDANCE_CODE"
}
```

**Response:**
- Success status
- Attendance details

---

### Assessment Module

#### 5. GET `/api/assessment/modules`
Get list of registered modules for current semester.

**Query Params:**
- `semester` (optional)

**Response:**
- Array of modules with details
- Credit units
- Lecturer information

---

#### 6. GET `/api/assessment/scores/[moduleCode]`
Get CA scores for a specific module.

**Response:**
- All CA components (Quiz, Assignment, etc.)
- Individual scores and contributions
- Total CA score and percentage
- Missing score indicators

---

## File Structure

```
src/
├── app/api/
│   ├── attendance/
│   │   ├── overview/route.ts
│   │   ├── module/[moduleCode]/route.ts
│   │   ├── validate-code/route.ts
│   │   └── mark/route.ts
│   └── assessment/
│       ├── modules/route.ts
│       └── scores/[moduleCode]/route.ts
├── lib/
│   ├── attendance/
│   │   └── utils.ts
│   ├── assessment/
│   │   └── utils.ts
│   └── validations/
│       ├── attendance.ts
│       └── assessment.ts
└── types/api/
    ├── attendance.ts
    └── assessment.ts
```

---

## Testing Commands

### 1. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test001@cosmopolitan.edu","password":"YOUR_PASSWORD"}' \
  -c cookies.txt
```

### 2. Test Attendance Overview
```bash
curl http://localhost:3000/api/attendance/overview -b cookies.txt
```

### 3. Test Module Attendance
```bash
curl http://localhost:3000/api/attendance/module/CS101 -b cookies.txt
```

### 4. Test Validate Code
```bash
curl -X POST http://localhost:3000/api/attendance/validate-code \
  -H "Content-Type: application/json" \
  -d '{"code":"TEST123"}' \
  -b cookies.txt
```

### 5. Test Mark Attendance
```bash
curl -X POST http://localhost:3000/api/attendance/mark \
  -H "Content-Type: application/json" \
  -d '{"code":"TEST123"}' \
  -b cookies.txt
```

### 6. Test Assessment Modules
```bash
curl http://localhost:3000/api/assessment/modules -b cookies.txt
```

### 7. Test CA Scores
```bash
curl http://localhost:3000/api/assessment/scores/CS101 -b cookies.txt
```

---

## Key Features

### Security
- JWT authentication required
- Student can only access own data
- Input validation with Zod
- Database transactions for critical operations

### Error Handling
- Standardized error responses
- Proper HTTP status codes
- User-friendly error messages

### Performance
- Parallel database queries
- Efficient aggregations
- Minimal data fetching
- Connection pooling

### Data Integrity
- Duplicate attendance prevention
- Code usage tracking
- Module registration verification
- Transaction-based updates

---

## Common Response Formats

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2025-10-14T12:00:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "type": "ERROR_TYPE",
    "message": "Error message"
  },
  "timestamp": "2025-10-14T12:00:00.000Z"
}
```

---

## Database Tables

### Attendance
- `attendance` - Attendance records
- `attendance_card_generator` - Attendance codes
- `sm_student_registered_module` - Module registrations
- `am_module_running` - Module details

### Assessment
- `sm_module_ca_entry` - CA scores
- `sm_module_ca_settings` - CA settings
- `sm_student_registered_module` - Module registrations
- `am_module_running` - Module details

---

## Status Codes

- `200` - Success
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `404` - Not Found
- `500` - Internal Server Error

---

## Implementation Status

- Validation Schemas: COMPLETE
- Type Definitions: COMPLETE
- Utility Functions: COMPLETE
- Attendance Routes (4): COMPLETE
- Assessment Routes (2): COMPLETE
- Documentation: COMPLETE

**Total Routes Implemented:** 6
**All Routes Tested:** Ready for Testing
**Authentication:** JWT-based
**Database:** MySQL via Prisma

---

**Last Updated:** October 14, 2025
