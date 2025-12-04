# Phase 9: API Routes Reference

Quick reference for all API routes implemented in Phase 9.

---

## Module 11: My Thesis Module

### GET /api/thesis/supervisors
**Description:** Fetch all active staff who can serve as thesis supervisors

**Authentication:** Required (JWT)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "staffId": "STAFF001",
      "title": "Dr.",
      "firstName": "John",
      "surname": "Doe",
      "email": "john.doe@cosmopolitan.edu",
      "department": "Computer Science",
      "fullName": "Dr. John Doe"
    }
  ],
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

### POST /api/thesis/submit
**Description:** Submit thesis details (title, supervisors, external examiner)

**Authentication:** Required (JWT)

**Request Body:**
```json
{
  "thesisTitle": "Impact of AI on Education",
  "supervisor1": "STAFF001",
  "supervisor2": "STAFF002",
  "supervisor3": "STAFF003",
  "externalExaminer": "Prof. Jane Smith"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "entryId": 123,
    "studentId": "25A-MED-NSC-0239",
    "thesisTitle": "Impact of AI on Education",
    "supervisor1": "STAFF001",
    "supervisor2": "STAFF002",
    "supervisor3": "STAFF003",
    "externalExaminer": "Prof. Jane Smith",
    "thesisFilePath": null,
    "plagiarismReportPath": null,
    "status": "Submitted",
    "dateSubmitted": "2025-10-14T10:30:00.000Z"
  },
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

### PATCH /api/thesis/upload-thesis/:entryId
**Description:** Upload thesis document (PDF, max 50MB)

**Authentication:** Required (JWT)

**Request:** multipart/form-data
- `file`: PDF file

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Thesis file uploaded successfully",
    "filePath": "uploads/thesis/thesis_25A-MED-NSC-0239_1728907800000.pdf"
  },
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

### PATCH /api/thesis/upload-plagiarism/:entryId
**Description:** Upload plagiarism report (PDF, max 10MB) and update graduation clearance

**Authentication:** Required (JWT)

**Request:** multipart/form-data
- `file`: PDF file

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Plagiarism report uploaded successfully. Graduation clearance updated.",
    "filePath": "uploads/plagiarism-reports/plagiarism_25A-MED-NSC-0239_1728907800000.pdf"
  },
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

### GET /api/thesis/status
**Description:** Get student's thesis submission status

**Authentication:** Required (JWT)

**Response:**
```json
{
  "success": true,
  "data": {
    "hasSubmission": true,
    "submission": {
      "entryId": 123,
      "thesisTitle": "Impact of AI on Education",
      "supervisor1": {
        "staffId": "STAFF001",
        "name": "Dr. John Doe",
        "email": "john.doe@cosmopolitan.edu"
      },
      "supervisor2": {
        "staffId": "STAFF002",
        "name": "Dr. Jane Smith",
        "email": "jane.smith@cosmopolitan.edu"
      },
      "supervisor3": null,
      "externalExaminer": "Prof. Jane Smith",
      "thesisFilePath": "uploads/thesis/thesis_25A-MED-NSC-0239_1728907800000.pdf",
      "plagiarismReportPath": "uploads/plagiarism-reports/plagiarism_25A-MED-NSC-0239_1728907800000.pdf",
      "status": "Submitted",
      "dateSubmitted": "2025-10-14T10:30:00.000Z"
    }
  },
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

## Module 12: Change of Course Module

### GET /api/change-of-course/courses
**Description:** Fetch all available courses (excluding student's current course)

**Authentication:** Required (JWT)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "courseCode": "CS102",
      "courseName": "Computer Science",
      "duration": 4,
      "durationType": "Years",
      "department": "Computing",
      "faculty": "Science"
    }
  ],
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

### GET /api/change-of-course/status
**Description:** Get student's change of course application status

**Authentication:** Required (JWT)

**Response:**
```json
{
  "success": true,
  "data": {
    "hasApplication": true,
    "application": {
      "entryId": 456,
      "studentId": "25A-MED-NSC-0239",
      "currentCourse": {
        "code": "CS101",
        "name": "Software Engineering"
      },
      "requestedCourse": {
        "code": "CS102",
        "name": "Computer Science"
      },
      "reason": "I want to focus more on theoretical computer science...",
      "parentName": "John Doe Sr.",
      "parentPhone": "+1234567890",
      "parentEmail": "john.doe.sr@example.com",
      "status": "Applied",
      "adminRemarks": null,
      "dateSubmitted": "2025-10-14T10:30:00.000Z",
      "dateProcessed": null
    }
  },
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

### POST /api/change-of-course/apply
**Description:** Submit change of course application

**Authentication:** Required (JWT)

**Request Body:**
```json
{
  "requestedCourse": "CS102",
  "reason": "I want to focus more on theoretical computer science and research...",
  "parentName": "John Doe Sr.",
  "parentPhone": "+1234567890",
  "parentEmail": "john.doe.sr@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "entryId": 456,
    "message": "Change of course application submitted successfully"
  },
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

### POST /api/change-of-course/accept
**Description:** Student accepts admin-approved course change

**Authentication:** Required (JWT)

**Request Body:**
```json
{
  "entryId": 456
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Change of course accepted successfully. Your course has been updated."
  },
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

### POST /api/change-of-course/reject
**Description:** Student rejects admin-approved course change

**Authentication:** Required (JWT)

**Request Body:**
```json
{
  "entryId": 456
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Change of course rejected successfully. Your current course remains unchanged."
  },
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

## Module 13: Progression Complaint Module

### GET /api/progression/failed-modules
**Description:** Fetch modules that student has failed

**Authentication:** Required (JWT)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "moduleCode": "CS201",
      "moduleName": "Data Structures",
      "semester": 1,
      "level": 200,
      "grade": "F",
      "decision": "Fail"
    }
  ],
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

### GET /api/progression/complaints
**Description:** Get all progression complaints by student

**Authentication:** Required (JWT)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "entryId": 789,
      "studentId": "25A-MED-NSC-0239",
      "currentLevel": 200,
      "currentSemester": 1,
      "requestedLevel": 300,
      "requestedSemester": 1,
      "reason": "I have successfully completed all required modules...",
      "supportingDocPath": "uploads/progression-documents/progression_25A-MED-NSC-0239_1728907800000.pdf",
      "status": "Applied",
      "adminRemarks": null,
      "dateSubmitted": "2025-10-14T10:30:00.000Z"
    }
  ],
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

### POST /api/progression/submit
**Description:** Submit new progression complaint with optional supporting document

**Authentication:** Required (JWT)

**Request:** multipart/form-data
- `requestedLevel`: string (number)
- `requestedSemester`: string (number)
- `reason`: string
- `file`: File (optional, PDF/JPG/PNG, max 10MB)

**Response:**
```json
{
  "success": true,
  "data": {
    "entryId": 789,
    "message": "Progression complaint submitted successfully"
  },
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

---

## Error Responses

All routes follow the same error response format:

```json
{
  "success": false,
  "error": {
    "type": "VALIDATION_ERROR",
    "message": "Thesis title is required"
  },
  "timestamp": "2025-10-14T10:30:00.000Z"
}
```

### Error Types
- `VALIDATION_ERROR` - Invalid input data (400)
- `AUTHENTICATION_ERROR` - Missing or invalid JWT (401)
- `AUTHORIZATION_ERROR` - User not authorized (403)
- `NOT_FOUND_ERROR` - Resource not found (404)
- `DATABASE_ERROR` - Database operation failed (500)
- `INTERNAL_ERROR` - Unexpected server error (500)

---

## Authentication

All routes require JWT authentication. Include the token in the request headers:

```
Authorization: Bearer <jwt_token>
```

Or as a cookie (automatic in browser):
```
Cookie: auth_token=<jwt_token>
```

---

## File Upload Guidelines

### Thesis Document
- **Max Size:** 50MB
- **Format:** PDF only
- **Endpoint:** PATCH `/api/thesis/upload-thesis/:entryId`

### Plagiarism Report
- **Max Size:** 10MB
- **Format:** PDF only
- **Endpoint:** PATCH `/api/thesis/upload-plagiarism/:entryId`

### Progression Supporting Document
- **Max Size:** 10MB
- **Formats:** PDF, JPG, PNG
- **Endpoint:** POST `/api/progression/submit` (multipart/form-data)

---

## Rate Limiting

Not currently implemented, but recommended for production:
- General API calls: 100 requests / 15 minutes per IP
- File uploads: 10 requests / 15 minutes per user
- Authentication: 5 attempts / 15 minutes per IP

---

## Testing with cURL

```bash
# Set your JWT token
TOKEN="your_jwt_token_here"

# Get supervisors
curl http://localhost:3002/api/thesis/supervisors \
  -H "Authorization: Bearer $TOKEN"

# Submit thesis
curl -X POST http://localhost:3002/api/thesis/submit \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "thesisTitle": "Test Thesis",
    "supervisor1": "STAFF001"
  }'

# Upload thesis file
curl -X PATCH http://localhost:3002/api/thesis/upload-thesis/123 \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@/path/to/thesis.pdf"

# Get change of course status
curl http://localhost:3002/api/change-of-course/status \
  -H "Authorization: Bearer $TOKEN"

# Submit progression complaint
curl -X POST http://localhost:3002/api/progression/submit \
  -H "Authorization: Bearer $TOKEN" \
  -F "requestedLevel=300" \
  -F "requestedSemester=1" \
  -F "reason=Detailed reason here..." \
  -F "file=@/path/to/document.pdf"
```

---

## Notes

1. All timestamps are in ISO 8601 format (UTC)
2. File paths are relative to project root
3. All responses include `success` boolean and `timestamp`
4. Property names use camelCase convention
5. Database fields are automatically converted to camelCase

---

For UI components and pages, see `PHASE_9_IMPLEMENTATION_REPORT.md`.
