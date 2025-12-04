# Registration Module - Setup & Installation Guide

## Overview
Complete implementation of the Student Registration Module for Cosmopolitan Student Portal with 7 pages, shared components, utilities, and custom hooks.

## Installation Instructions

### 1. Install Missing Dependencies

Run the following command to install required Radix UI packages:

```bash
npm install @radix-ui/react-tabs @radix-ui/react-dialog @radix-ui/react-select @radix-ui/react-checkbox @radix-ui/react-scroll-area
```

### 2. Verify Installation

After installation, verify all dependencies are installed:

```bash
npm list | grep radix-ui
```

You should see:
- @radix-ui/react-tabs
- @radix-ui/react-dialog
- @radix-ui/react-select
- @radix-ui/react-checkbox
- @radix-ui/react-scroll-area
- @radix-ui/react-alert-dialog (already installed)
- @radix-ui/react-avatar (already installed)
- @radix-ui/react-dropdown-menu (already installed)
- @radix-ui/react-label (already installed)
- @radix-ui/react-progress (already installed)
- @radix-ui/react-separator (already installed)
- @radix-ui/react-slot (already installed)

## Project Structure

```
cosmopolitan-portal/
├── src/
│   ├── app/
│   │   └── registration/
│   │       ├── new-student/
│   │       │   └── page.tsx                    # New Student Registration
│   │       ├── register-modules/
│   │       │   └── page.tsx                    # Module Registration (Fresh + Carry-Over)
│   │       ├── add-drop/
│   │       │   └── page.tsx                    # Add/Drop Modules
│   │       ├── defer/
│   │       │   └── page.tsx                    # Defer Semester
│   │       ├── module-evaluation/
│   │       │   └── page.tsx                    # Module Evaluation (34 questions)
│   │       ├── complaint/
│   │       │   └── page.tsx                    # Registration Complaint
│   │       └── print/
│   │           └── page.tsx                    # Registration Summary/Print
│   │
│   ├── components/
│   │   ├── registration/
│   │   │   ├── module-card.tsx                 # Reusable module card
│   │   │   ├── module-selection-panel.tsx      # Selected modules panel
│   │   │   ├── credit-load-indicator.tsx       # Credit load status display
│   │   │   ├── conflict-warning.tsx            # Timetable conflict warning
│   │   │   ├── registration-period-banner.tsx  # Registration period display
│   │   │   ├── evaluation-question.tsx         # Evaluation question component
│   │   │   └── complaint-table.tsx             # Complaint history table
│   │   │
│   │   └── ui/
│   │       ├── tabs.tsx                        # Tabs component
│   │       ├── dialog.tsx                      # Dialog/Modal component
│   │       ├── select.tsx                      # Select dropdown component
│   │       ├── checkbox.tsx                    # Checkbox component
│   │       ├── table.tsx                       # Table component
│   │       ├── breadcrumb.tsx                  # Breadcrumb navigation
│   │       └── scroll-area.tsx                 # Scroll area component
│   │
│   ├── hooks/
│   │   ├── use-registration-settings.ts        # Fetch registration settings
│   │   ├── use-conflict-detection.ts           # Detect timetable conflicts
│   │   ├── use-credit-calculator.ts            # Calculate and validate credits
│   │   └── use-module-search.ts                # Search and filter modules
│   │
│   ├── lib/
│   │   ├── registration-utils.ts               # Utility functions
│   │   └── validations/
│   │       └── registration.ts                 # Zod validation schemas
│   │
│   └── types/
│       └── registration.ts                     # TypeScript interfaces
```

## Features Implemented

### 1. New Student Registration (`/registration/new-student`)
- Student information display
- Available modules browsing with search/filter
- Module selection with credit tracking
- Conflict detection
- Credit load validation
- Confirmation modal
- Success animation

### 2. Module Registration (`/registration/register-modules`)
- Registration period banner with countdown
- Financial clearance check
- Tabs for Fresh and Carry-Over modules
- Separate module lists per tab
- Real-time credit calculation
- Conflict detection across both tabs
- Registration summary panel
- Confirmation modal with full preview

### 3. Add/Drop Modules (`/registration/add-drop`)
- Add/Drop period status
- Three tabs: Available, Registered, History
- Add modules with credit validation
- Drop modules with minimum credit protection
- Change history with timestamps
- Credit load summary

### 4. Defer Semester (`/registration/defer`)
- Deferment application form
- Reason textarea with character counter
- File upload (PDF/JPG/PNG, max 5MB)
- File preview and validation
- Terms and conditions checkbox
- Pending application detection
- Application history with admin remarks

### 5. Module Evaluation (`/registration/module-evaluation`)
- Semester selection
- Module list with evaluation status
- 34 evaluation questions grouped by category:
  - Teaching Quality (Q1-Q10)
  - Course Content (Q11-Q20)
  - Assessment (Q21-Q28)
  - Resources (Q29-Q32)
  - General (Q33-Q34)
- Section navigation
- Progress indicator
- 5-star rating system
- Optional comments
- Anonymous submission

### 6. Registration Complaint (`/registration/complaint`)
- Complaint submission form
- Complaint type dropdown
- Module code input (optional)
- Description textarea
- Complaint history table
- Status tracking
- Complaint details modal
- Admin response display
- Timeline tracking

### 7. Registration Summary/Print (`/registration/print`)
- Semester selection
- Student photo and details
- QR code for verification
- Registered modules table
- Total credit load
- Print functionality
- PDF download
- Email to student
- Print-optimized CSS

## Key Components

### ModuleCard
Displays module information with:
- Module code and name
- Credits and type badges
- Lecturer information
- Add/Remove buttons
- Conflict indicators
- Hover animations

### ModuleSelectionPanel
Shows selected modules with:
- Drag-and-drop reordering (visual)
- Remove buttons
- Total credit counter
- Scrollable list
- Empty state

### CreditLoadIndicator
Visual credit tracking with:
- Progress bar
- Current/Min/Max display
- Color-coded status
- Validation messages
- Warning indicators

### ConflictWarning
Alert banner showing:
- Number of conflicts
- Conflicting modules
- Time slot details
- Resolution suggestions

### RegistrationPeriodBanner
Period information with:
- Start and end dates
- Days remaining countdown
- Status indicator
- Urgent styling for deadlines

### EvaluationQuestion
Rating component with:
- Question text
- 5-star rating buttons
- Category label
- Required indicator
- Selection feedback

### ComplaintTable
Data table featuring:
- Sortable columns
- Status badges
- Click to view details
- Responsive design
- Empty state

## Custom Hooks

### useRegistrationSettings
Fetches registration settings including:
- Credit limits (min/max)
- Registration periods
- Add/drop periods
- Evaluation periods
- Current semester/session

### useConflictDetection
Detects timetable conflicts:
- Checks selected modules against timetable
- Returns list of conflicts
- Provides conflict details
- Checks specific modules

### useCreditCalculator
Calculates and validates credits:
- Total credit calculation
- Credit load status
- Can add/remove validation
- Color-coded indicators

### useModuleSearch
Provides search functionality:
- Debounced search
- Type filtering
- Module statistics
- Clear search option

## Utility Functions

### Credit Calculation
- `calculateTotalCredits()` - Sum module credits
- `checkCreditLoadValid()` - Validate against min/max
- `getCreditLoadStatus()` - Get status with message
- `getCreditLoadColor()` - Get color class for status

### Conflict Detection
- `detectConflicts()` - Find timetable conflicts
- `doTimesOverlap()` - Check time slot overlap
- `timeToMinutes()` - Convert time to minutes

### Date/Time Formatting
- `formatDate()` - Format date for display
- `formatDateTime()` - Format date and time
- `daysUntil()` - Calculate days remaining
- `getRegistrationPeriodStatus()` - Get period status
- `formatRegistrationPeriod()` - Format period with status

### Module Operations
- `filterModules()` - Search and filter modules
- `sortModulesByCode()` - Sort alphabetically by code
- `sortModulesByName()` - Sort by module name
- `groupModulesByType()` - Group Core/Elective
- `isModuleSelected()` - Check if module selected

### File Operations
- `formatFileSize()` - Human-readable file size
- `isValidFileType()` - Validate file type
- `downloadFile()` - Download file to browser

### Status Display
- `getStatusColor()` - Get badge color for status
- `debounce()` - Debounce function for search

### QR Code & Print
- `generateQRCodeData()` - Create QR code data
- `formatRegistrationSummary()` - Format for printing

## Validation Schemas

All forms use Zod validation:
- `newStudentRegistrationSchema` - New student registration
- `moduleRegistrationSchema` - Module registration
- `addModuleSchema` - Add module
- `dropModuleSchema` - Drop module
- `deferSemesterSchema` - Defer semester with file validation
- `moduleEvaluationSchema` - 34 questions + comments
- `registrationComplaintSchema` - Complaint submission
- `moduleSearchSchema` - Search filters

## TypeScript Types

Comprehensive type definitions:
- `Module` - Module information
- `RegisteredModule` - Registered module with status
- `RegistrationSettings` - System settings
- `TimetableSlot` - Timetable slot
- `TimetableConflict` - Conflict information
- `StudentRegistrationInfo` - Student data
- `ModuleRegistrationRequest/Response` - API types
- `AddDropAction` - Add/drop history
- `DefermentApplication` - Deferment data
- `EvaluationQuestion` - Question data
- `ModuleEvaluation` - Evaluation data
- `RegistrationComplaint` - Complaint data
- `RegistrationSummary` - Print summary
- `CreditLoadStatus` - Credit validation status

## API Endpoints Required

The frontend expects these API endpoints to exist:

### Registration Settings
- GET `/api/registration/settings` - Registration settings

### New Student
- GET `/api/registration/new-student/info` - Student info
- GET `/api/registration/new-student/modules` - Available modules
- POST `/api/registration/new-student/register` - Submit registration

### Module Registration
- GET `/api/registration/meta` - Settings, modules, timetable
- POST `/api/registration/register` - Submit registration
- POST `/api/registration/check-conflict` - Check conflicts

### Add/Drop
- GET `/api/registration/add-drop/data` - Available & registered modules
- POST `/api/registration/add-drop/add` - Add module
- DELETE `/api/registration/add-drop/drop` - Drop module

### Defer
- GET `/api/registration/defer/status` - Current status & history
- POST `/api/registration/defer/submit` - Submit deferment

### Evaluation
- GET `/api/registration/evaluation/modules/:semester` - Modules to evaluate
- POST `/api/registration/evaluation/submit` - Submit evaluation

### Complaint
- GET `/api/registration/complaint/list` - All complaints
- POST `/api/registration/complaint/submit` - Submit complaint

### Print
- GET `/api/registration/summary/:semester` - Registration summary
- GET `/api/registration/summary/:semester/pdf` - Download PDF
- POST `/api/registration/summary/:semester/email` - Email summary

### Timetable
- GET `/api/registration/timetable` - Module timetable data

## Navigation Setup

Add these routes to your sidebar navigation:

```typescript
{
  title: 'Registration',
  items: [
    { title: 'New Student', href: '/registration/new-student' },
    { title: 'Register Modules', href: '/registration/register-modules' },
    { title: 'Add/Drop', href: '/registration/add-drop' },
    { title: 'Defer Semester', href: '/registration/defer' },
    { title: 'Module Evaluation', href: '/registration/module-evaluation' },
    { title: 'Complaints', href: '/registration/complaint' },
    { title: 'Print Summary', href: '/registration/print' },
  ],
}
```

## Design Features

### Animations
- Framer Motion page transitions
- Staggered list animations
- Hover effects on cards
- Loading skeletons
- Success animations

### Responsive Design
- Mobile-first approach
- Breakpoints: sm, md, lg, xl
- Touch-friendly buttons
- Collapsible navigation
- Stack layout on mobile

### Dark Mode
- Full dark mode support
- Tailwind dark: variants
- Proper contrast ratios
- Consistent theming

### Accessibility
- ARIA labels
- Keyboard navigation
- Focus management
- Screen reader support
- Semantic HTML

### User Feedback
- Toast notifications (Sonner)
- Loading states
- Error messages
- Validation feedback
- Confirmation dialogs

## Testing Checklist

### New Student Registration
- [ ] Load available modules
- [ ] Search modules
- [ ] Filter by type
- [ ] Add module (under max)
- [ ] Try add module (over max)
- [ ] Remove module
- [ ] Check conflict detection
- [ ] Submit with valid credits
- [ ] Submit with invalid credits

### Module Registration
- [ ] Check financial clearance
- [ ] View registration period
- [ ] Switch between tabs
- [ ] Add fresh modules
- [ ] Add carry-over modules
- [ ] Check credit calculation
- [ ] Detect conflicts
- [ ] Preview confirmation
- [ ] Submit registration

### Add/Drop
- [ ] Check add/drop period
- [ ] View available modules
- [ ] Add module
- [ ] View registered modules
- [ ] Drop module
- [ ] Check minimum credit protection
- [ ] View change history
- [ ] Credit validation

### Defer Semester
- [ ] Fill reason (min 20 chars)
- [ ] Upload document
- [ ] Validate file size
- [ ] Validate file type
- [ ] Accept terms
- [ ] Submit application
- [ ] View history
- [ ] Check pending warning

### Module Evaluation
- [ ] Select semester
- [ ] View modules
- [ ] Start evaluation
- [ ] Answer all 34 questions
- [ ] Navigate sections
- [ ] Check progress
- [ ] Add comments
- [ ] Submit evaluation
- [ ] Verify can't re-evaluate

### Complaint
- [ ] Select complaint type
- [ ] Enter module code
- [ ] Write description
- [ ] Submit complaint
- [ ] View history
- [ ] Click complaint details
- [ ] View admin response

### Print Summary
- [ ] Select semester
- [ ] View summary
- [ ] Print page
- [ ] Download PDF
- [ ] Email to self
- [ ] Check QR code
- [ ] Verify print layout

## Known Limitations

1. **QR Code Generation**: Currently shows placeholder. Implement actual QR code generation using `qrcode` or `react-qr-code` library.

2. **PDF Generation**: Backend needs to implement PDF generation. Consider using `puppeteer` or `pdfkit`.

3. **File Upload**: Implement proper file storage (S3, local filesystem, etc.).

4. **Timetable Data**: Requires actual timetable data structure from database.

5. **Real-time Updates**: Consider WebSocket for live registration updates.

## Future Enhancements

1. **Drag & Drop**: Fully functional drag-and-drop module reordering
2. **Module Preview**: Detailed module information modal
3. **Saved Searches**: Save frequently used search filters
4. **Registration Cart**: Save draft registrations
5. **Notifications**: Real-time notifications for deadlines
6. **Analytics**: Registration statistics and insights
7. **Mobile App**: Progressive Web App support
8. **Offline Mode**: Cache data for offline access
9. **Batch Operations**: Select multiple modules at once
10. **Export Options**: Export to Excel, CSV

## Support

For issues or questions:
1. Check console for error messages
2. Verify API endpoints are implemented
3. Check network tab for failed requests
4. Ensure all dependencies are installed
5. Verify environment variables are set

## License

This module is part of the Cosmopolitan Student Portal project.

---

**Phase 4 Complete**: Registration Module fully implemented and ready for integration with backend APIs.
