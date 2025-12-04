# Attendance API Testing Guide

## Prerequisites

- Server running on http://localhost:3002
- Database populated with test data
- Valid JWT token in cookies (login first)
- Test student: 25A-MED-NSC-0239 / Test@123

## API Endpoints Testing

### 1. Get Attendance Overview

**Endpoint**: `GET /api/attendance/overview`

**cURL Command**:
```bash
curl -X GET http://localhost:3002/api/attendance/overview \
  -H "Cookie: accessToken=YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "overallPercentage": 85.5,
    "totalAttended": 17,
    "totalClasses": 20,
    "modules": [
      {
        "moduleCode": "CS101",
        "moduleName": "Introduction to Programming",
        "attended": 8,
        "total": 10,
        "percentage": 80.0
      }
    ],
    "semester": "2025-1"
  },
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

**Test Cases**:
- [ ] Returns 200 status code
- [ ] Contains valid percentage calculations
- [ ] Lists all registered modules
- [ ] Shows correct semester
- [ ] Returns 401 without auth token

---

### 2. Get Module Attendance Details

**Endpoint**: `GET /api/attendance/module/[moduleCode]`

**cURL Command**:
```bash
curl -X GET http://localhost:3002/api/attendance/module/CS101 \
  -H "Cookie: accessToken=YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

**Expected Response**:
```json
{
  "success": true,
  "data": {
    "moduleCode": "CS101",
    "moduleName": "Introduction to Programming",
    "attendance": [
      {
        "date": "2025-10-14",
        "time": "09:00 - 11:00",
        "venue": "Lecture Hall",
        "marked": true
      },
      {
        "date": "2025-10-13",
        "time": "09:00 - 11:00",
        "venue": "Lecture Hall",
        "marked": false
      }
    ],
    "attended": 8,
    "total": 10,
    "percentage": 80.0
  },
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

**Test Cases**:
- [ ] Returns module-specific data
- [ ] Shows all class dates (held and attended)
- [ ] Marks correct dates as attended
- [ ] Returns 404 for invalid module code
- [ ] Returns 403 if student not registered

---

### 3. Validate Attendance Code

**Endpoint**: `POST /api/attendance/validate-code`

**cURL Command**:
```bash
curl -X POST http://localhost:3002/api/attendance/validate-code \
  -H "Cookie: accessToken=YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "ABC123XYZ",
    "location": {
      "latitude": 4.2105,
      "longitude": 101.9758
    }
  }'
```

**Expected Response (Valid Code)**:
```json
{
  "success": true,
  "data": {
    "valid": true,
    "message": "Valid attendance code",
    "classDetails": {
      "moduleCode": "CS101",
      "moduleName": "Introduction to Programming",
      "venue": "Lecture Hall",
      "time": "2025-10-14"
    }
  },
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

**Expected Response (Invalid Code)**:
```json
{
  "success": true,
  "data": {
    "valid": false,
    "message": "Invalid attendance code"
  },
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

**Test Cases**:
- [ ] Accepts valid code
- [ ] Rejects invalid code
- [ ] Rejects expired code (>24hrs)
- [ ] Rejects already used code
- [ ] Checks student registration
- [ ] Validates location format
- [ ] Returns appropriate error messages

---

### 4. Mark Attendance

**Endpoint**: `POST /api/attendance/mark`

**cURL Command**:
```bash
curl -X POST http://localhost:3002/api/attendance/mark \
  -H "Cookie: accessToken=YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "ABC123XYZ",
    "location": {
      "latitude": 4.2105,
      "longitude": 101.9758
    },
    "timestamp": "2025-10-14T10:00:00.000Z"
  }'
```

**Expected Response (Success)**:
```json
{
  "success": true,
  "data": {
    "success": true,
    "message": "Attendance marked successfully",
    "attendance": {
      "moduleCode": "CS101",
      "moduleName": "Introduction to Programming",
      "date": "2025-10-14",
      "time": "09:00 - 11:00",
      "venue": "Lecture Hall"
    }
  },
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

**Expected Response (Error)**:
```json
{
  "success": false,
  "error": {
    "type": "VALIDATION_ERROR",
    "message": "You have already marked attendance for this class"
  },
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

**Test Cases**:
- [ ] Marks attendance successfully
- [ ] Updates code as used (IsUsed = 1)
- [ ] Inserts record in attendance table
- [ ] Prevents duplicate attendance
- [ ] Validates code before marking
- [ ] Returns class details
- [ ] Atomic transaction (rollback on error)

---

### 5. Get Recent Attendance

**Endpoint**: `GET /api/attendance/recent`

**cURL Command**:
```bash
curl -X GET http://localhost:3002/api/attendance/recent \
  -H "Cookie: accessToken=YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

**Expected Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "123",
      "moduleCode": "CS101",
      "moduleName": "Introduction to Programming",
      "date": "2025-10-14",
      "time": "09:00 - 11:00",
      "status": "present"
    },
    {
      "id": "122",
      "moduleCode": "CS102",
      "moduleName": "Data Structures",
      "date": "2025-10-13",
      "time": "14:00 - 16:00",
      "status": "present"
    }
  ],
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

**Test Cases**:
- [ ] Returns last 5 records
- [ ] Orders by insertion date (desc)
- [ ] Includes module details
- [ ] Shows correct status
- [ ] Returns empty array if no records

---

## Database Setup for Testing

### 1. Create Test Attendance Code

```sql
-- Insert a valid attendance code
INSERT INTO attendance_card_generator (
  GeneratedCode,
  ModuleCode,
  TimetableID,
  ClassDate,
  SemesterCode,
  IsUsed,
  UsedBy
) VALUES (
  'TEST123CODE',
  'CS101',
  1,
  CURDATE(),
  '2025-1',
  0,
  NULL
);
```

### 2. Verify Student Registration

```sql
-- Check if student is registered for module
SELECT * FROM sm_student_registered_module
WHERE StudentID = '25A-MED-NSC-0239'
  AND ModuleCode = 'CS101'
  AND SemesterCode = '2025-1';
```

### 3. Check Existing Attendance

```sql
-- View student's attendance records
SELECT
  a.EntryID,
  a.ModuleCode,
  a.ClassDate,
  a.TimetableID,
  m.ModuleName
FROM attendance a
LEFT JOIN am_module_running m ON a.ModuleCode = m.ModuleCode
WHERE a.StudentID = '25A-MED-NSC-0239'
ORDER BY a.ClassDate DESC;
```

### 4. Reset Test Code

```sql
-- Reset a code for retesting
UPDATE attendance_card_generator
SET IsUsed = 0, UsedBy = NULL
WHERE GeneratedCode = 'TEST123CODE';
```

---

## Postman Collection

### Collection Settings
- **Base URL**: `{{base_url}}` = http://localhost:3002
- **Auth Token**: `{{access_token}}` = (get from login)

### Request Examples

#### 1. Login (Get Token)
```
POST {{base_url}}/api/auth/login
Content-Type: application/json

{
  "studentId": "25A-MED-NSC-0239",
  "password": "Test@123"
}

// Extract accessToken from cookies for other requests
```

#### 2. Get Overview
```
GET {{base_url}}/api/attendance/overview
Cookie: accessToken={{access_token}}
```

#### 3. Validate Code
```
POST {{base_url}}/api/attendance/validate-code
Cookie: accessToken={{access_token}}
Content-Type: application/json

{
  "code": "TEST123CODE",
  "location": {
    "latitude": 4.2105,
    "longitude": 101.9758
  }
}
```

#### 4. Mark Attendance
```
POST {{base_url}}/api/attendance/mark
Cookie: accessToken={{access_token}}
Content-Type: application/json

{
  "code": "TEST123CODE",
  "location": {
    "latitude": 4.2105,
    "longitude": 101.9758
  },
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

---

## Frontend Testing

### Manual Testing Steps

1. **Login Flow**
   ```
   1. Navigate to http://localhost:3002/login
   2. Enter 25A-MED-NSC-0239 / Test@123
   3. Click "Sign In"
   4. Should redirect to /dashboard
   ```

2. **View Attendance Overview**
   ```
   1. Click "Attendance" in navigation
   2. Should see circular progress indicator
   3. Should see module table with data
   4. Should see bar chart
   5. Try changing semester selector
   ```

3. **Mark Attendance - QR Scanner**
   ```
   1. Click "Mark Attendance" button
   2. Click "Scan QR Code" tab
   3. Click "Open QR Scanner"
   4. Allow camera permission
   5. Show QR code to camera
   6. Should detect and submit automatically
   7. Should show success modal
   ```

4. **Mark Attendance - Manual Entry**
   ```
   1. Click "Mark Attendance" button
   2. Click "Manual Entry" tab
   3. Enter code: TEST123CODE
   4. Click "Submit Code"
   5. Should show success modal
   6. Should update recent attendance list
   ```

5. **Error Cases**
   ```
   1. Try marking with used code → Should error
   2. Try marking without location → Should error
   3. Try marking duplicate → Should error
   4. Try invalid code → Should error
   ```

---

## Automated Testing (Jest)

### Sample Test File

```typescript
// src/__tests__/api/attendance/mark.test.ts

import { POST } from '@/app/api/attendance/mark/route';
import { NextRequest } from 'next/server';

describe('/api/attendance/mark', () => {
  it('should mark attendance successfully', async () => {
    const request = new NextRequest('http://localhost:3002/api/attendance/mark', {
      method: 'POST',
      body: JSON.stringify({
        code: 'TEST123CODE',
        location: { latitude: 4.2105, longitude: 101.9758 }
      }),
      headers: {
        'Cookie': 'accessToken=VALID_TOKEN'
      }
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.message).toBe('Attendance marked successfully');
  });

  it('should reject duplicate attendance', async () => {
    // Mark attendance first time
    // Try marking again
    // Should get error
  });
});
```

---

## Performance Testing

### Load Testing with Apache Bench

```bash
# Test overview endpoint (100 requests, 10 concurrent)
ab -n 100 -c 10 \
  -H "Cookie: accessToken=YOUR_TOKEN" \
  http://localhost:3002/api/attendance/overview

# Expected: < 500ms average response time
```

### Metrics to Monitor

- Response time per endpoint
- Database query execution time
- Memory usage
- CPU usage
- Error rate
- Cache hit rate

---

## Common Issues & Solutions

### Issue 1: 401 Unauthorized
**Cause**: Missing or invalid JWT token
**Solution**:
```bash
# Login first to get token
curl -X POST http://localhost:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"studentId":"25A-MED-NSC-0239","password":"Test@123"}' \
  -c cookies.txt

# Use cookie file in subsequent requests
curl -X GET http://localhost:3002/api/attendance/overview \
  -b cookies.txt
```

### Issue 2: Code Already Used
**Cause**: Attendance code has IsUsed = 1
**Solution**:
```sql
UPDATE attendance_card_generator
SET IsUsed = 0, UsedBy = NULL
WHERE GeneratedCode = 'YOUR_CODE';
```

### Issue 3: Student Not Registered
**Cause**: No record in sm_student_registered_module
**Solution**:
```sql
INSERT INTO sm_student_registered_module
(StudentID, ModuleCode, SemesterCode)
VALUES ('25A-MED-NSC-0239', 'CS101', '2025-1');
```

### Issue 4: Code Expired
**Cause**: ClassDate is more than 24 hours old
**Solution**:
```sql
UPDATE attendance_card_generator
SET ClassDate = CURDATE()
WHERE GeneratedCode = 'YOUR_CODE';
```

---

## Checklist

### API Testing
- [ ] All 5 endpoints tested
- [ ] Auth token validation works
- [ ] Error responses are correct
- [ ] Success responses are correct
- [ ] Database updates verified
- [ ] Performance is acceptable

### Frontend Testing
- [ ] Overview page loads correctly
- [ ] Mark attendance page works
- [ ] QR scanner functions
- [ ] Manual entry functions
- [ ] Success modal displays
- [ ] Recent attendance updates
- [ ] Error messages display
- [ ] Mobile responsive

### Integration Testing
- [ ] End-to-end flow works
- [ ] Data consistency maintained
- [ ] Transactions work correctly
- [ ] Cache invalidation works

### Security Testing
- [ ] Auth required on all routes
- [ ] Students can't access others' data
- [ ] Input validation works
- [ ] SQL injection prevented
- [ ] XSS prevention verified

---

## Test Results Template

```
Date: __________
Tester: __________
Environment: Development / Staging / Production

API Endpoints:
[ ] GET /api/attendance/overview - PASS / FAIL
[ ] GET /api/attendance/module/[code] - PASS / FAIL
[ ] GET /api/attendance/recent - PASS / FAIL
[ ] POST /api/attendance/validate-code - PASS / FAIL
[ ] POST /api/attendance/mark - PASS / FAIL

Frontend:
[ ] Overview page - PASS / FAIL
[ ] Mark attendance page - PASS / FAIL
[ ] QR scanner - PASS / FAIL
[ ] Manual entry - PASS / FAIL

Performance:
[ ] Response time < 500ms - PASS / FAIL
[ ] Page load < 2s - PASS / FAIL
[ ] Build successful - PASS / FAIL

Issues Found: ________________________________________
```

---

**Version**: 1.0.0
**Last Updated**: October 14, 2025
**Status**: Ready for Testing ✓
