# Immediate Action Checklist - Registration Module Completion
**Priority:** 🔴 CRITICAL
**Estimated Time:** 3-5 days
**Goal:** Make registration features fully functional

---

## Phase 1: Registration API Routes (Day 1-3)

### Day 1: Core Registration APIs (4 routes)

#### ☐ 1. Registration Settings API
**File:** `src/app/api/registration/settings/route.ts`
```typescript
GET /api/registration/settings
- Fetch registration settings (min/max credits, dates)
- Check if registration period is open
- Return settings object
```

#### ☐ 2. Registration Metadata API
**File:** `src/app/api/registration/meta/route.ts`
```typescript
GET /api/registration/meta
- Fetch comprehensive registration metadata
- Include fresh modules, carry-over modules, timetables
- Check financial clearance
- Return all data needed for registration page
```

#### ☐ 3. Module Registration API (Returning Students)
**File:** `src/app/api/registration/register/route.ts`
```typescript
POST /api/registration/register
- Validate module selection
- Check credit load limits
- Detect timetable conflicts
- Insert registration records
- Return success/error
```

#### ☐ 4. Conflict Check API
**File:** `src/app/api/registration/check-conflict/route.ts`
```typescript
POST /api/registration/check-conflict
- Check timetable conflicts for module
- Return conflict status and details
```

---

### Day 2: Add/Drop Module APIs (5 routes)

#### ☐ 5. Add/Drop Data API
**File:** `src/app/api/registration/add-drop/data/route.ts`
```typescript
GET /api/registration/add-drop/data
- Fetch available modules
- Fetch registered modules
- Fetch change history
- Return comprehensive add/drop data
```

#### ☐ 6. Available Modules API
**File:** `src/app/api/registration/add-drop/available/route.ts`
```typescript
GET /api/registration/add-drop/available
- Fetch modules not yet registered
- Filter by level/semester
- Include timetable info
```

#### ☐ 7. Registered Modules API
**File:** `src/app/api/registration/add-drop/registered/route.ts`
```typescript
GET /api/registration/add-drop/registered
- Fetch currently registered modules
- Include registration status
```

#### ☐ 8. Add Module API
**File:** `src/app/api/registration/add-drop/add/route.ts`
```typescript
POST /api/registration/add-drop/add
- Validate add/drop period
- Check timetable conflicts
- Check credit load limit
- Insert registration record
```

#### ☐ 9. Drop Module API
**File:** `src/app/api/registration/add-drop/drop/route.ts`
```typescript
DELETE /api/registration/add-drop/drop
- Validate add/drop period
- Check minimum credit load
- Delete registration record
```

---

### Day 3: Defer, Evaluation & Complaint APIs (7 routes)

#### ☐ 10. Defer Status API
**File:** `src/app/api/registration/defer/status/route.ts`
```typescript
GET /api/registration/defer/status
- Check active deferment application
- Fetch deferment history
```

#### ☐ 11. Defer Submit API
**File:** `src/app/api/registration/defer/submit/route.ts`
```typescript
POST /api/registration/defer/submit
- Validate deferment reason
- Check for existing pending application
- Insert deferment record
- Send notification to admin
```

#### ☐ 12. Evaluation Modules API
**File:** `src/app/api/registration/evaluation/modules/[semester]/route.ts`
```typescript
GET /api/registration/evaluation/modules/:semester
- Fetch registered modules for semester
- Check IsLecturerRated flag
- Return modules list
```

#### ☐ 13. Evaluation Submit API
**File:** `src/app/api/registration/evaluation/submit/route.ts`
```typescript
POST /api/registration/evaluation/submit
- Validate all 34 question responses
- Insert into sm_staff_review table
- Update IsLecturerRated flag
- Ensure one evaluation per module per student
```

#### ☐ 14. Complaint List API
**File:** `src/app/api/registration/complaint/list/route.ts`
```typescript
GET /api/registration/complaint/list
- Fetch all complaints for student
- Include status and dates
```

#### ☐ 15. Complaint Submit API
**File:** `src/app/api/registration/complaint/submit/route.ts`
```typescript
POST /api/registration/complaint/submit
- Validate complaint data
- Check for existing pending complaint
- Insert complaint record
```

#### ☐ 16. Registration Summary API
**File:** `src/app/api/registration/summary/[semester]/route.ts`
```typescript
GET /api/registration/summary/:semester
- Fetch registered modules for semester
- Fetch student info
- Generate barcode data
- Return summary data for printing
```

---

## Phase 2: Missing Components (Day 4)

#### ☐ 17. Deferment History Component
**File:** `src/components/registration/deferment-history.tsx`
```typescript
- Display list of deferment applications
- Show status badges (Applied, Approved, Rejected)
- Display dates, reasons, admin remarks
```

#### ☐ 18. Registration Summary Printable Component
**File:** `src/components/registration/registration-summary-printable.tsx`
```typescript
- Printable registration summary layout
- Student info header
- Registered modules table
- Total credit load
- QR code/barcode for verification
- Print-friendly CSS
```

---

## Phase 3: Testing (Day 5)

### End-to-End Testing Checklist

#### ☐ 19. Test New Student Registration
- [ ] Navigate to `/registration/new-student`
- [ ] Select modules
- [ ] Check credit load validation
- [ ] Submit registration
- [ ] Verify success message
- [ ] Check database records

#### ☐ 20. Test Returning Student Registration
- [ ] Navigate to `/registration/register-modules`
- [ ] Load fresh and carry-over modules
- [ ] Select modules
- [ ] Check conflict detection
- [ ] Submit registration
- [ ] Verify database insert

#### ☐ 21. Test Add/Drop Modules
- [ ] Navigate to `/registration/add-drop`
- [ ] View available modules
- [ ] Add a module
- [ ] View registered modules
- [ ] Drop a module
- [ ] Check change history tab

#### ☐ 22. Test Defer Semester
- [ ] Navigate to `/registration/defer`
- [ ] Fill deferment form
- [ ] Upload supporting document
- [ ] Submit application
- [ ] Check deferment history display

#### ☐ 23. Test Module Evaluation
- [ ] Navigate to `/registration/module-evaluation`
- [ ] Select semester
- [ ] View registered modules
- [ ] Fill evaluation form (34 questions)
- [ ] Submit evaluation
- [ ] Verify "Already evaluated" indicator

#### ☐ 24. Test Registration Complaint
- [ ] Navigate to `/registration/complaint`
- [ ] Submit new complaint
- [ ] View complaint history
- [ ] Check status tracking

#### ☐ 25. Test Registration Print/Summary
- [ ] Navigate to `/registration/print`
- [ ] View registration summary
- [ ] Check barcode/QR code generation
- [ ] Test print functionality
- [ ] Test PDF download

---

## Implementation Guidelines

### Database Queries Needed
All queries should be added to: `src/lib/db/queries/registration.ts`

```typescript
// Add these functions:
- getRegistrationSettings()
- getRegistrationMetadata(studentId, semester)
- checkTimetableConflict(moduleCode, registeredModules)
- insertModuleRegistration(studentId, moduleCode, semester, status)
- deleteModuleRegistration(registrationId)
- getAvailableModules(studentId, level, semester)
- getRegisteredModules(studentId, semester)
- getAddDropHistory(studentId, semester)
- insertDefermentApplication(studentId, data)
- getDefermentHistory(studentId)
- getModulesForEvaluation(studentId, semester)
- insertModuleEvaluation(studentId, moduleCode, responses)
- getRegistrationComplaints(studentId)
- insertRegistrationComplaint(studentId, data)
- getRegistrationSummary(studentId, semester)
```

### Validation Schemas
Add to: `src/lib/validations/registration-api.ts`

```typescript
// Registration schemas
- registrationSchema
- addDropSchema
- defermentSchema
- evaluationSchema (34 questions)
- complaintSchema
```

### Error Handling
Standard error responses:
- 400: Validation error
- 401: Unauthorized
- 403: Registration period closed / Financial clearance required
- 404: Resource not found
- 409: Conflict (duplicate registration, timetable conflict)
- 500: Server error

---

## Success Criteria

After completing this checklist:
- ✅ All 7 registration pages are fully functional
- ✅ Students can register for modules
- ✅ Students can add/drop modules
- ✅ Students can defer semesters
- ✅ Students can evaluate modules
- ✅ Students can submit complaints
- ✅ Students can print registration summary
- ✅ All forms validate correctly
- ✅ All errors are handled gracefully
- ✅ Database records are created correctly

---

## Quick Reference: Database Tables

### Key Tables for Registration Module:
- `sm_student_registered_module` - Module registrations
- `sm_student_registration_complain` - Registration complaints
- `sm_registration_settings` - Registration settings (dates, credit limits)
- `am_module_running` - Available modules
- `timetable` - Module timetables
- `sm_staff_review` - Module evaluations
- `sm_student_defer_semester` - Deferment applications (if exists)
- `finance_clearance` - Financial clearance status

---

## Notes

- All APIs should use the auth middleware (already configured)
- All APIs should validate input with Zod schemas
- All APIs should return consistent JSON responses
- All APIs should log errors appropriately
- Use Prisma for all database operations
- Follow existing code patterns in other API routes

---

## After Completion

Once all 25 items are checked:
1. Run full test suite
2. Check for console errors
3. Verify database records
4. Update documentation
5. Mark Module 4 as COMPLETE ✅
6. Move to Phase 2 (File Uploads & QR Scanner)

---

**Last Updated:** October 15, 2025
**Status:** Ready for Implementation
