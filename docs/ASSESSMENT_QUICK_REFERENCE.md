# Assessment Module - Quick Reference Guide

## Quick Start

### Accessing the Assessment Page
1. Login to the portal: http://localhost:3002
2. Navigate to **Dashboard → Assessment** (or click Assessment in sidebar)
3. View your CA scores across all registered modules

### Test User Credentials
- **Student ID**: 25A-MED-NSC-0239
- **Password**: Test@123

---

## API Endpoints

### 1. Get Registered Modules
```http
GET /api/assessment/modules?semester=2024-1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "modules": [
      {
        "moduleCode": "CSC301",
        "moduleName": "Database Systems",
        "creditUnit": 3,
        "lecturer": "Dr. John Smith",
        "semester": "2024-1"
      }
    ]
  }
}
```

### 2. Get Module CA Scores
```http
GET /api/assessment/scores/CSC301
```

**Response:**
```json
{
  "success": true,
  "data": {
    "moduleCode": "CSC301",
    "moduleName": "Database Systems",
    "totalCAScore": 33.5,
    "totalCAPercentage": 40,
    "components": [
      {
        "name": "Quiz 1",
        "score": 15,
        "maxScore": 20,
        "percentage": 10,
        "contribution": 7.5,
        "missing": false
      }
    ]
  }
}
```

### 3. Get Performance Summary
```http
GET /api/assessment/summary?semester=2024-1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "semester": "2024-1",
    "modules": [...],
    "overallAverage": 75.5,
    "highestScore": 92.0,
    "lowestScore": 58.3,
    "modulesWithMissingScores": ["CSC301"]
  }
}
```

---

## Component Usage

### Import Components
```typescript
import {
  ModuleCACard,
  CABreakdown,
  CAPerformanceChart
} from '@/components/assessment';
```

### Use Hooks
```typescript
import {
  useCAPerformanceSummary,
  useModuleCAScores,
  useCAStats
} from '@/hooks/use-assessment';

// In component
const { data, isLoading, error } = useCAPerformanceSummary();
const { overallAverage, highestScore } = useCAStats();
```

---

## Database Queries

### Check Student CA Scores
```sql
SELECT
    s.CAName,
    e.CAScore,
    s.CAMarked,
    s.CAPerCon
FROM sm_module_ca_entry e
JOIN sm_module_ca_settings s ON e.SettingsID = s.EntryID
WHERE e.StudentID = '25A-MED-NSC-0239'
AND s.ModuleCode = 'CSC301';
```

### Check Registered Modules
```sql
SELECT
    r.ModuleCode,
    m.ModuleName,
    m.CreditLoad
FROM sm_student_registered_module r
JOIN am_module_running m ON r.ModuleCode = m.ModuleCode
WHERE r.StudentID = '25A-MED-NSC-0239'
AND r.SemesterCode = '2024-1';
```

### Insert CA Setting
```sql
INSERT INTO sm_module_ca_settings
(CAName, CADescription, ModuleCode, SemesterCode, CAMarked, CAPerCon, InsertedBy)
VALUES
('Quiz 1', 'First Quiz', 'CSC301', '2024-1', 20, 10, 'ADMIN');
```

### Insert CA Score
```sql
INSERT INTO sm_module_ca_entry
(StudentID, SettingsID, CAScore, InsertedBy)
VALUES
('25A-MED-NSC-0239', 1, 15, 'LECTURER');
```

---

## Color Coding

| Score Range | Status | Color |
|------------|--------|-------|
| ≥80% | Excellent | Green |
| 70-79% | Good | Blue |
| 60-69% | Fair | Yellow |
| 50-59% | Needs Improvement | Orange |
| <50% | Poor | Red |

---

## File Locations

### Pages
- `/src/app/dashboard/assessment/page.tsx`

### API Routes
- `/src/app/api/assessment/modules/route.ts`
- `/src/app/api/assessment/scores/[moduleCode]/route.ts`
- `/src/app/api/assessment/summary/route.ts`

### Components
- `/src/components/assessment/module-ca-card.tsx`
- `/src/components/assessment/ca-breakdown.tsx`
- `/src/components/assessment/ca-performance-chart.tsx`

### Utilities
- `/src/lib/assessment/utils.ts`
- `/src/hooks/use-assessment.ts`

### Types
- `/src/types/assessment.ts`
- `/src/types/api/assessment.ts`

---

## Common Tasks

### Add New CA Component
1. Insert into `sm_module_ca_settings`
2. Set `CAName`, `CAMarked`, `CAPerCon`
3. Link to `ModuleCode` and `SemesterCode`

### Enter Student Score
1. Insert into `sm_module_ca_entry`
2. Link to `SettingsID` (from settings table)
3. Set `StudentID` and `CAScore`

### View CA Breakdown
1. Navigate to Assessment page
2. Find module card
3. Click to expand
4. View component breakdown

### Calculate Total CA
```typescript
const totalCA = components.reduce((sum, comp) => {
  const contribution = (comp.score / comp.maxScore) * comp.percentage;
  return sum + contribution;
}, 0);
```

---

## Troubleshooting

### No modules showing
- Check `sm_student_registered_module` table
- Verify `SemesterCode` matches current semester
- Ensure student has registered modules

### Scores not displaying
- Check `sm_module_ca_entry` for student records
- Verify `SettingsID` links to valid settings
- Ensure `CAScore` is not null

### Total CA incorrect
- Verify all `CAPerCon` percentages
- Check `CAMarked` max scores
- Ensure all components have settings

### Authentication error
- Check JWT token validity
- Verify cookies are enabled
- Re-login if token expired

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `F5` | Refresh data |
| `ESC` | Close modals |
| `Tab` | Navigate elements |
| `Enter` | Expand/collapse cards |

---

## Mobile Support

✅ Fully responsive design
✅ Touch-friendly interactions
✅ Optimized for small screens
✅ Swipe gestures supported

---

## Browser Support

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | 90+ | ✅ Supported |
| Firefox | 88+ | ✅ Supported |
| Safari | 14+ | ✅ Supported |
| Edge | 90+ | ✅ Supported |

---

## Performance Tips

1. **Caching**: Data cached for 4 minutes
2. **Lazy Loading**: Components load on demand
3. **Pagination**: Limit displayed items if needed
4. **Debouncing**: Search/filter with debounce

---

## Related Modules

- **Module 6**: Results & Transcript
- **Module 3**: Registration
- **Module 4**: Attendance
- **Module 1**: Dashboard

---

## Quick Links

- [Full Implementation Documentation](./ASSESSMENT_MODULE_IMPLEMENTATION.md)
- [Project Requirements](./COSMOPOLITAN_STUDENT_PORTAL_REQUIREMENTS.md)
- [Database Schema](./prisma/schema.prisma)
- [API Documentation](./docs/api/)

---

**Last Updated**: October 14, 2025
