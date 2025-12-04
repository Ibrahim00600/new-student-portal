# Attendance Module - Quick Reference Guide

## Routes

### User Pages
- **Overview**: `/dashboard/attendance`
- **Mark Attendance**: `/dashboard/attendance/mark`

### API Endpoints
- `GET /api/attendance/overview` - Get attendance statistics
- `GET /api/attendance/module/[moduleCode]` - Get module details
- `GET /api/attendance/recent` - Get recent 5 records
- `POST /api/attendance/validate-code` - Validate attendance code
- `POST /api/attendance/mark` - Mark attendance

## Key Files

### Pages
```
src/app/dashboard/attendance/page.tsx
src/app/dashboard/attendance/mark/page.tsx
```

### API Routes
```
src/app/api/attendance/overview/route.ts
src/app/api/attendance/module/[moduleCode]/route.ts
src/app/api/attendance/validate-code/route.ts
src/app/api/attendance/mark/route.ts
src/app/api/attendance/recent/route.ts
```

### Components
```
src/components/attendance/attendance-stats-card.tsx
src/components/attendance/attendance-table.tsx
src/components/attendance/attendance-chart.tsx
src/components/attendance/qr-code-scanner.tsx
src/components/attendance/attendance-success-modal.tsx
src/components/attendance/recent-attendance-list.tsx
```

### Utilities & Types
```
src/lib/attendance/utils.ts
src/lib/validations/attendance.ts
src/hooks/use-attendance.ts
src/types/attendance.ts
src/types/api/attendance.ts
```

## Database Tables

### Main Tables
- **attendance** - Attendance records
- **attendance_card_generator** - Attendance codes
- **sm_student_registered_module** - Student modules
- **am_module_running** - Module details
- **sm_student** - Student info

## Color Coding

### Attendance Percentages
- 🟢 **Green (Excellent)**: ≥ 90%
- 🔵 **Blue (Good)**: 75-89%
- 🟡 **Yellow (Warning)**: 60-74%
- 🔴 **Red (Critical)**: < 60%

## Testing

### Test Student
- **ID**: 25A-MED-NSC-0239
- **Password**: Test@123

### Test Flow
1. Login with test credentials
2. Navigate to `/dashboard/attendance`
3. View attendance overview
4. Click "Mark Attendance"
5. Try QR scan or manual entry
6. Verify success modal appears

## Common Issues

### Camera Not Working
```bash
# Ensure HTTPS
# Check browser permissions
# Allow camera access
```

### Location Not Available
```bash
# Enable location services
# Allow location permission
# Check device GPS
```

### Invalid Code Error
```bash
# Code expired (>24hrs)
# Code already used
# Not registered for module
```

## Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Environment Setup

```env
DATABASE_URL="mysql://user:pass@localhost:3306/cosmopolitanedu_db"
JWT_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3002"
NODE_ENV="development"
```

## Key Features

✅ QR code scanning with live camera
✅ Manual code entry
✅ Geolocation verification
✅ Circular progress indicators
✅ Sortable attendance table
✅ Interactive bar charts
✅ Recent attendance sidebar
✅ Success animations with confetti
✅ Low attendance warnings
✅ Responsive mobile design
✅ Toast notifications
✅ Loading states & skeletons
✅ Error handling
✅ Semester filtering

## API Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "type": "VALIDATION_ERROR",
    "message": "Error message",
    "details": { ... }
  },
  "timestamp": "2025-10-14T10:00:00.000Z"
}
```

## Cache Configuration

- **Stale Time**: 4 minutes (240000ms)
- **Recent Attendance Refetch**: 1 minute
- **Auto Invalidation**: On mutations

## Performance Targets

- Page Load: < 2s
- API Response: < 500ms
- QR Detection: < 3s
- Build Success: ✓

## Browser Requirements

- Modern browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- Cookies enabled
- WebRTC support (for camera)
- Geolocation API support

## Production Checklist

- [x] All components implemented
- [x] API routes functional
- [x] Type safety verified
- [x] Build successful
- [x] Responsive design
- [x] Error handling
- [x] Security implemented
- [x] Documentation complete

## Support

For issues or questions:
1. Check error console in browser
2. Verify database connection
3. Check JWT token validity
4. Review API logs
5. Ensure permissions granted (camera/location)

---

**Module**: Attendance Management
**Version**: 1.0.0
**Status**: Production Ready ✓
**Last Updated**: October 14, 2025
