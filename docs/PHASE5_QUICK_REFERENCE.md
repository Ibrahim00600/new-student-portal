# Phase 5 API Routes - Quick Reference

## All Endpoints

| # | Method | Endpoint | File | Purpose |
|---|--------|----------|------|---------|
| 1 | GET | `/api/results/semesters` | `results/semesters/route.ts` | List all semesters with results |
| 2 | GET | `/api/results/:semester` | `results/[semester]/route.ts` | Get results for semester with GPA |
| 3 | GET | `/api/results/summary` | `results/summary/route.ts` | Get all results with CGPA |
| 4 | GET | `/api/results/complaint/list` | `results/complaint/list/route.ts` | List all complaints |
| 5 | POST | `/api/results/complaint/submit` | `results/complaint/submit/route.ts` | Submit new complaint |
| 6 | GET | `/api/portals/transcript/list` | `portals/transcript/list/route.ts` | List transcript requests |
| 7 | POST | `/api/portals/transcript/request` | `portals/transcript/request/route.ts` | Submit transcript request |
| 8 | PATCH | `/api/portals/transcript/upload-receipt/:id` | `portals/transcript/upload-receipt/[id]/route.ts` | Upload payment receipt |
| 9 | GET | `/api/interim-transcript` | `interim-transcript/route.ts` | Get full transcript data |
| 10 | GET | `/api/timetable/exam/:semester` | `timetable/exam/[semester]/route.ts` | Get exam timetable |

## Authentication

All routes require JWT token in HTTP-only cookie:
```
Cookie: accessToken=YOUR_JWT_TOKEN
```

## Grade Point Mapping

```
A+ = 5.0    B+ = 4.0    C+ = 3.0    D = 2.0
A  = 4.5    B  = 3.5    C  = 2.5    F = 0.0
```

## GPA Calculation

```
WGP = GradePoint × CreditUnit
Semester GPA = Σ(WGP) / Σ(CreditUnit)
CGPA = Σ(all WGP) / Σ(all CreditUnit)
```

## Status Codes

### Complaint Status
- `0` = Pending
- `1` = Approved
- `2` = Rejected

### Transcript Status
- `0` = Applied
- `1` = Processing
- `2` = Completed
- `3` = Rejected

### Financial Clearance
- `IsResult = 1` = Cleared to view results
- `IsResult = 0` = Not cleared (403 Forbidden)

## File Upload Specs

**Allowed:** .pdf, .jpg, .jpeg, .png
**Max Size:** 5MB
**Storage:** `public/uploads/transcripts/`
**Naming:** UUID-based

## Common Errors

| Status | Error | Solution |
|--------|-------|----------|
| 401 | Unauthorized | Check JWT token in cookie |
| 403 | Forbidden | Check financial clearance |
| 404 | Not Found | Verify semester/module code |
| 400 | Bad Request | Check request body format |

## Database Tables Used

- `sm_analysed_semester_result` - Semester list
- `sm_module_result_entry` - Student results
- `am_module` - Module details & credit units
- `sm_student_registered_module` - Module registration
- `sm_assessment_complain` - Result complaints
- `sm_student_transcript` - Transcript requests
- `finance_clearance` - Financial clearance
- `exam_timetable_hall` - Exam schedule
- `timetable_venue` - Exam venues
- `timetable_semester` - Semester info
- `courses` - Course requirements

## Testing with cURL

**Get Results:**
```bash
curl http://localhost:3000/api/results/2024-1 \
  -H "Cookie: accessToken=TOKEN"
```

**Submit Complaint:**
```bash
curl -X POST http://localhost:3000/api/results/complaint/submit \
  -H "Cookie: accessToken=TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"moduleCode":"CS101","semesterCode":"2024-1","complaintType":"Grade Dispute","message":"Error in score"}'
```

**Upload Receipt:**
```bash
curl -X PATCH http://localhost:3000/api/portals/transcript/upload-receipt/1 \
  -H "Cookie: accessToken=TOKEN" \
  -F "file=@receipt.pdf"
```

## Dependencies Required

```bash
npm install uuid @types/uuid
```

## Directory Structure

```
src/app/api/
├── results/
│   ├── semesters/route.ts
│   ├── [semester]/route.ts
│   ├── summary/route.ts
│   └── complaint/
│       ├── list/route.ts
│       └── submit/route.ts
├── portals/transcript/
│   ├── list/route.ts
│   ├── request/route.ts
│   └── upload-receipt/[id]/route.ts
├── interim-transcript/route.ts
└── timetable/exam/[semester]/route.ts

public/uploads/transcripts/
```

## Key Features

✅ JWT Authentication
✅ Financial Clearance Enforcement
✅ GPA/CGPA Calculation
✅ File Upload Security
✅ Input Validation (Zod)
✅ Duplicate Prevention
✅ Error Handling
✅ TypeScript Type Safety
