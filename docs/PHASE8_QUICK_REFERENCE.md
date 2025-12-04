# Phase 8: Portals Module - Quick Reference

## API Endpoints Overview

### Hostel Portal

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/portals/hostel/list/[gender]` | List hostels by gender |
| GET | `/api/portals/hostel/[hostelId]/rooms` | Get rooms and beds |
| POST | `/api/portals/hostel/check-clearance` | Check financial clearance |
| POST | `/api/portals/hostel/reserve` | Reserve a bed |
| GET | `/api/portals/hostel/my-room` | Get my reservation |

### Internship Portal

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/portals/internship/status` | Get application status |
| POST | `/api/portals/internship/apply` | Submit application |
| GET | `/api/portals/internship/letter/[entryId]` | Get internship letter |
| PATCH | `/api/portals/internship/upload-acceptance/[entryId]` | Upload acceptance |

### Service Desk Portal

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/portals/service-desk/types` | Get ticket categories |
| POST | `/api/portals/service-desk/submit` | Submit ticket |
| GET | `/api/portals/service-desk/tickets` | List my tickets |
| GET | `/api/portals/service-desk/ticket/[ticketId]` | Get ticket details |
| POST | `/api/portals/service-desk/reply/[ticketId]` | Reply to ticket |

---

## Quick Testing with cURL

### Hostel - List Male Hostels
```bash
curl http://localhost:3000/api/portals/hostel/list/Male \
  -H "Cookie: accessToken=YOUR_TOKEN"
```

### Hostel - Reserve Bed
```bash
curl -X POST http://localhost:3000/api/portals/hostel/reserve \
  -H "Cookie: accessToken=YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"bedId": 1, "hostelId": 1, "roomId": 1}'
```

### Internship - Submit Application
```bash
curl -X POST http://localhost:3000/api/portals/internship/apply \
  -H "Cookie: accessToken=YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Tech Corp",
    "companyAddress": "123 Business Street",
    "companyState": "Lagos",
    "companyPhone": "08012345678",
    "companyEmail": "hr@techcorp.com",
    "position": "Software Engineer Intern",
    "startDate": "2025-01-15",
    "duration": 6
  }'
```

### Service Desk - Submit Ticket
```bash
curl -X POST http://localhost:3000/api/portals/service-desk/submit \
  -H "Cookie: accessToken=YOUR_TOKEN" \
  -F "title=Cannot access results" \
  -F "category=Academic" \
  -F "priority=High" \
  -F "description=I am unable to view my semester results in the portal"
```

### Service Desk - List Tickets
```bash
curl "http://localhost:3000/api/portals/service-desk/tickets?status=Open&page=1" \
  -H "Cookie: accessToken=YOUR_TOKEN"
```

---

## Common Use Cases

### 1. Complete Hostel Reservation Flow
```javascript
// Step 1: Check clearance
const clearance = await fetch('/api/portals/hostel/check-clearance', {
  method: 'POST',
  credentials: 'include'
});

// Step 2: List available hostels
const hostels = await fetch('/api/portals/hostel/list/Male', {
  credentials: 'include'
});

// Step 3: View rooms for selected hostel
const rooms = await fetch('/api/portals/hostel/1/rooms', {
  credentials: 'include'
});

// Step 4: Reserve a bed
const reservation = await fetch('/api/portals/hostel/reserve', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    bedId: 5,
    hostelId: 1,
    roomId: 2
  })
});

// Step 5: View my reservation
const myRoom = await fetch('/api/portals/hostel/my-room', {
  credentials: 'include'
});
```

### 2. Complete Internship Application Flow
```javascript
// Step 1: Check current status
const status = await fetch('/api/portals/internship/status', {
  credentials: 'include'
});

// Step 2: Submit application (if none exists)
const application = await fetch('/api/portals/internship/apply', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    companyName: "Tech Company Ltd",
    companyAddress: "123 Main Street, Victoria Island",
    companyState: "Lagos",
    companyPhone: "08012345678",
    companyEmail: "hr@techcompany.com",
    position: "Software Developer Intern",
    startDate: "2025-02-01",
    duration: 6
  })
});

// Step 3: After approval, get letter
const letter = await fetch('/api/portals/internship/letter/1', {
  credentials: 'include'
});

// Step 4: Upload acceptance document
const formData = new FormData();
formData.append('supervisorName', 'John Doe');
formData.append('supervisorPhone', '08099887766');
formData.append('supervisorEmail', 'john@company.com');
formData.append('acceptanceDocument', file);

const upload = await fetch('/api/portals/internship/upload-acceptance/1', {
  method: 'PATCH',
  credentials: 'include',
  body: formData
});
```

### 3. Complete Service Desk Ticket Flow
```javascript
// Step 1: Get ticket categories
const types = await fetch('/api/portals/service-desk/types', {
  credentials: 'include'
});

// Step 2: Submit ticket with attachments
const formData = new FormData();
formData.append('title', 'System Login Issue');
formData.append('category', 'Technical');
formData.append('priority', 'High');
formData.append('description', 'Unable to login to the portal...');
formData.append('attachment0', file1);
formData.append('attachment1', file2);

const ticket = await fetch('/api/portals/service-desk/submit', {
  method: 'POST',
  credentials: 'include',
  body: formData
});

// Step 3: List my tickets
const tickets = await fetch('/api/portals/service-desk/tickets?page=1', {
  credentials: 'include'
});

// Step 4: View specific ticket
const details = await fetch('/api/portals/service-desk/ticket/1', {
  credentials: 'include'
});

// Step 5: Reply to ticket
const replyData = new FormData();
replyData.append('message', 'Here is the screenshot...');
replyData.append('attachment0', screenshot);

const reply = await fetch('/api/portals/service-desk/reply/1', {
  method: 'POST',
  credentials: 'include',
  body: replyData
});
```

---

## Validation Rules

### Hostel Reservation
- Must have financial clearance (IsHostel = 1)
- Cannot have existing reservation for current semester
- Bed must be Available (not Reserved/Occupied)
- Bed, Room, and Hostel must be valid and linked

### Internship Application
- Company name: 2-145 characters
- Address: 10-500 characters
- Phone: 10-20 characters, numbers only
- Email: Valid email format
- Duration: 1-12 months
- Cannot have duplicate application for semester
- Can only upload acceptance when approved

### Service Desk Ticket
- Title: 5-255 characters
- Description: 20-5000 characters
- Priority: Low, Medium, High, Urgent
- Attachments: Max 5 files, 5MB each
- Allowed types: PDF, JPG, PNG, DOC, DOCX
- Auto-generated ticket number: TKT-YYYY-NNNN

---

## File Upload Guidelines

### Internship Acceptance Document
- **Max Size:** 10MB
- **Allowed Types:** PDF, JPG, PNG
- **Storage:** `/public/uploads/internship/`
- **Naming:** `{timestamp}-{uuid}.{ext}`

### Service Desk Attachments
- **Max Size:** 5MB per file
- **Max Files:** 5 per ticket, 3 per reply
- **Allowed Types:** PDF, JPG, PNG, DOC, DOCX
- **Storage:** `/public/uploads/service-desk/`
- **Naming:** `{timestamp}-{uuid}.{ext}`

---

## Error Codes

| Status | Type | Common Causes |
|--------|------|---------------|
| 400 | VALIDATION_ERROR | Invalid input, missing fields |
| 401 | AUTHENTICATION_ERROR | Missing/invalid token |
| 403 | AUTHORIZATION_ERROR | No permission, no clearance |
| 404 | NOT_FOUND_ERROR | Resource doesn't exist |
| 409 | CONFLICT_ERROR | Duplicate submission, bed occupied |
| 500 | INTERNAL_ERROR | Server error |

---

## Database Tables

### Hostel
- `hostel` - Hostel info
- `hostel_room` - Room details
- `hostel_room_bed` - Bed availability
- `hostel_room_allocation` - Student reservations
- `finance_clearance` - Financial status

### Internship
- `sm_student_internship` - Applications
- `sm_graduation_clearance` - Clearance status
- `student` - Student info
- `programme` - Programme details

### Service Desk
- `help_desk_complain` - Tickets
- `help_desk_complain_type` - Categories
- `help_desk_complain_tracker` - Responses

---

## Key Files

### API Routes
```
src/app/api/portals/
├── hostel/
│   ├── list/[gender]/route.ts
│   ├── [hostelId]/rooms/route.ts
│   ├── check-clearance/route.ts
│   ├── reserve/route.ts
│   └── my-room/route.ts
├── internship/
│   ├── status/route.ts
│   ├── apply/route.ts
│   ├── letter/[entryId]/route.ts
│   └── upload-acceptance/[entryId]/route.ts
└── service-desk/
    ├── types/route.ts
    ├── submit/route.ts
    ├── tickets/route.ts
    ├── ticket/[ticketId]/route.ts
    └── reply/[ticketId]/route.ts
```

### Supporting Files
```
src/lib/
├── validations/portals.ts  # Zod schemas
├── utils/portals.ts         # Helper functions
└── errors.ts                # Error handlers
```

---

## Test Credentials

**Student ID:** 25A-MED-NSC-0239
**Password:** Test@123

Use for testing all portal endpoints.

---

## Quick Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Run linter
npm run lint

# Format code
npm run format
```

---

## Status Codes Reference

### Hostel Bed Status
- `Available` - Can be reserved
- `Reserved` - Allocated to student
- `Occupied` - Currently in use

### Internship Application Status
- `0` - Applied
- `1` - Approved
- `2` - Rejected
- `3` - Completed

### Service Desk Ticket Status
- `Open` - Newly submitted
- `In Progress` - Being handled
- `Pending` - Waiting for student
- `Resolved` - Issue fixed
- `Closed` - Archived

### Ticket Priority
- `Low` - Non-urgent issues
- `Medium` - Standard priority
- `High` - Important issues
- `Urgent` - Critical issues

---

For detailed documentation, see: `PHASE8_PORTALS_MODULE_COMPLETE.md`
