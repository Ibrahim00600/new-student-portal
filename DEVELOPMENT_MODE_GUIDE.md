# Development Mode Guide

## Registration Module - Development Configuration

This guide explains how the registration module is configured to bypass restrictions during development.

---

## Overview

In **development mode** (`NODE_ENV=development`), the registration module automatically bypasses:

1. ✅ **Financial clearance checks** - Students don't need to be financially cleared
2. ✅ **Registration period restrictions** - Registration is always open
3. ✅ **Add/Drop period restrictions** - Add/Drop is always available
4. ✅ **Re-registration blocking** - Students can register multiple times (previous registrations are deleted)

---

## Configuration

### Environment Variables

Located in `.env.local`:

```bash
# Environment
NODE_ENV=development

# Development Mode Configuration
# When enabled, bypasses financial clearance and registration period checks
# Set to 'production' to enforce all restrictions
NEXT_PUBLIC_DEV_MODE=true
```

### How to Enable/Disable Development Mode

**To Enable Development Mode (Default):**
```bash
NODE_ENV=development
```

**To Disable Development Mode (Production):**
```bash
NODE_ENV=production
# Or remove NEXT_PUBLIC_DEV_MODE
```

---

## What Gets Bypassed in Development Mode

### 1. Financial Clearance (`/api/registration/meta`)

**Development Mode:**
```typescript
// Always returns cleared status
isFinanciallyCleared = true
console.log('[DEV MODE] Financial clearance bypassed for development')
```

**Production Mode:**
```typescript
// Checks actual clearance from database
const clearance = await prisma.finance_clearance.findFirst({...})
isFinanciallyCleared = clearance?.Status === 'Cleared' ||
                       (clearance?.OutstandingAmount || 0) <= 50000
```

### 2. Registration Period (`/api/registration/settings`)

**Development Mode:**
```typescript
// Extended periods for testing
registrationStart: 30 days ago
registrationEnd: 90 days from now
addDropStart: 30 days ago
addDropEnd: 60 days from now
```

**Production Mode:**
```typescript
// Fetches actual dates from database
// Or uses semester start/end dates
```

### 3. Registration Submission (`/api/registration/register`)

**Development Mode:**
```typescript
// Skips clearance check
console.log('[DEV MODE] Skipping financial clearance check')

// Allows re-registration (deletes existing records)
if (existingRegistration) {
  await prisma.sm_student_registered_module.deleteMany({...})
}
```

**Production Mode:**
```typescript
// Enforces clearance
if (!isCleared) {
  throw badRequestError('Financial clearance required')
}

// Blocks re-registration
if (existingRegistration) {
  throw badRequestError('Already registered')
}
```

### 4. Registration Status (`/api/registration/status`)

**Always Open:**
```typescript
const isRegistrationOpen = true  // Line 66
```

---

## API Endpoints Created

The following endpoints were created to support the registration module:

### 1. `/api/registration/meta` - Registration Metadata
**Method:** GET
**Returns:**
- Available fresh modules
- Available carry-over modules
- Timetable information
- Financial clearance status (bypassed in dev mode)
- Current semester

**Development Behavior:**
- `isFinanciallyCleared: true` (always)

---

### 2. `/api/registration/settings` - Registration Settings
**Method:** GET
**Returns:**
- Credit limits (min: 12, max: 24, spillover: 30)
- Registration period dates
- Add/Drop period dates

**Development Behavior:**
- Extended registration period (30 days ago to 90 days from now)
- Extended add/drop period (30 days ago to 60 days from now)

---

### 3. `/api/registration/register` - Submit Registration
**Method:** POST
**Body:**
```json
{
  "studentId": "string",
  "semester": "string",
  "freshModules": ["string"],
  "carryOverModules": ["string"],
  "totalCredits": number
}
```

**Development Behavior:**
- Skips financial clearance validation
- Allows re-registration (deletes previous registration)
- No period validation

---

### 4. `/api/registration/status` - Registration Status
**Method:** GET
**Returns:**
- Registration open/closed status
- Registration period dates
- New student status
- Has registered status

**Development Behavior:**
- `isRegistrationOpen: true` (always)

---

## Testing the Registration Module

### 1. Start Development Server

```bash
cd cosmopolitan-portal
npm run dev
```

### 2. Navigate to Registration

Go to: `http://localhost:3000/dashboard/registration/register-modules`

### 3. Expected Behavior

✅ **No financial clearance warning** - The yellow warning banner should not appear

✅ **Registration period banner shows "Open"** - Green status indicator

✅ **Can select and register modules** - All modules are selectable

✅ **Can re-register** - Previous registrations are automatically deleted

✅ **No period restrictions** - Registration is always available

---

## Switching to Production Mode

To test with actual restrictions enforced:

### 1. Update `.env.local`

```bash
NODE_ENV=production
NEXT_PUBLIC_DEV_MODE=false
```

### 2. Restart Development Server

```bash
# Stop current server (Ctrl+C)
npm run dev
```

### 3. Expected Production Behavior

❌ **Financial clearance required** - Warning banner appears if not cleared

❌ **Registration period enforced** - Only allowed within configured dates

❌ **Cannot re-register** - Error if already registered for semester

❌ **Strict validation** - All business rules enforced

---

## Database Requirements

The registration module queries these tables:

### Required Tables:
- `sm_student_information` - Student details
- `sm_student_registered_module` - Registration records
- `am_module` - Module definitions
- `sm_module_result_entry` - Module results (for carry-overs)
- `timetable_class` - Class timetable
- `timetable_semester` - Semester information

### Optional Tables (for production):
- `finance_clearance` - Financial clearance status
- `registration_settings` - Registration configuration
- `sm_registration_history` - Registration audit log

---

## Development Workflow

### Typical Development Flow:

1. **Development Mode (Default)**
   - Work on UI/UX
   - Test registration flow
   - Test module selection
   - Test conflict detection
   - No restrictions

2. **Testing Phase**
   - Keep development mode
   - Populate test data
   - Test edge cases
   - Verify calculations

3. **Production Testing**
   - Switch to production mode
   - Test with actual clearance data
   - Test period restrictions
   - Verify business rules

4. **Deployment**
   - Deploy with `NODE_ENV=production`
   - All restrictions enforced
   - Full validation active

---

## Troubleshooting

### Issue: Still seeing financial clearance warning

**Solution:**
1. Check `.env.local` has `NODE_ENV=development`
2. Restart development server
3. Clear browser cache / hard refresh
4. Check API response at `/api/registration/meta`

### Issue: Registration period shows "Closed"

**Solution:**
1. Verify `NODE_ENV=development` in `.env.local`
2. Check `/api/registration/settings` response
3. Restart server after env changes

### Issue: Cannot re-register

**Solution:**
1. Ensure development mode is active
2. Check console for `[DEV MODE]` log messages
3. Manually delete from `sm_student_registered_module` if needed:
   ```sql
   DELETE FROM sm_student_registered_module
   WHERE StudentID = 'YOUR_STUDENT_ID'
   AND SemesterCode = 'SEMESTER_CODE';
   ```

### Issue: Modules not loading

**Solution:**
1. Check student has `CourseCode` and `StudentLevel` in `sm_student_information`
2. Verify modules exist in `am_module` for that course/level
3. Check browser console for API errors
4. Verify database connection

---

## Console Log Messages

When development mode is active, you'll see these messages in the server console:

```
[DEV MODE] Financial clearance bypassed for development
[DEV MODE] Using development registration settings with extended periods
[DEV MODE] Skipping financial clearance check for registration
[DEV MODE] Deleting existing registration to allow re-registration
```

These confirm that development mode bypasses are working correctly.

---

## Security Note

⚠️ **IMPORTANT**: Never deploy to production with `NODE_ENV=development`

The development mode bypasses are security-sensitive and must **only** be used in local development environments. Always verify production deployments use:

```bash
NODE_ENV=production
```

---

## Summary

✅ **Development Mode Active** = No restrictions, fast iteration
🔒 **Production Mode** = Full validation, security enforced

Development mode makes it easy to test and develop the registration module without worrying about financial clearance, registration periods, or other business restrictions. Simply ensure `NODE_ENV=development` is set in your `.env.local` file.
