# Quick Start Guide - Digital Transformation & Shared Components

## Quick Access

### Digital Transformation Page
```
URL: http://localhost:3002/dashboard/digital-transformation
```

### Import Shared Components
```typescript
import {
  SearchableSelect,
  DataTable,
  Modal,
  Pagination,
  BarcodeGenerator,
  FloatLabelInput,
  FloatTextarea
} from '@/components/shared';
```

---

## Component Quick Reference

### 1. SearchableSelect
```tsx
<SearchableSelect
  label="Country"
  options={[
    { value: 'ng', label: 'Nigeria' },
    { value: 'gh', label: 'Ghana' }
  ]}
  value={country}
  onChange={setCountry}
  placeholder="Select country"
  error={errors.country}
/>
```

### 2. DataTable
```tsx
const columns = [
  { key: 'id', header: 'ID', sortable: true },
  { key: 'name', header: 'Name', sortable: true },
  {
    key: 'status',
    header: 'Status',
    render: (value) => <Badge>{value}</Badge>
  }
];

<DataTable
  data={users}
  columns={columns}
  pagination
  pageSize={10}
  selectable
  exportable
/>
```

### 3. Modal
```tsx
<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Confirm Action"
  footer={
    <>
      <Button variant="outline" onClick={() => setIsOpen(false)}>
        Cancel
      </Button>
      <Button onClick={handleConfirm}>Confirm</Button>
    </>
  }
>
  <p>Are you sure?</p>
</Modal>
```

### 4. Pagination
```tsx
<Pagination
  currentPage={page}
  totalPages={20}
  onPageChange={setPage}
  showFirstLast
/>
```

### 5. BarcodeGenerator
```tsx
// QR Code
<BarcodeGenerator
  value="https://example.com"
  format="qrcode"
  width={200}
  height={200}
  showDownload
  showPrint
/>

// Barcode
<BarcodeGenerator
  value="123456789"
  format="barcode"
  width={300}
  height={100}
  displayValue
/>
```

---

## API Endpoints

### Digital Transformation Report
```bash
GET /api/digital-transformation/report?semester=2024-1
Authorization: Bearer <token>

Response:
{
  success: true,
  data: {
    semester: "2024-1",
    modules: [...],
    overallCompliance: 85,
    compliantModules: 5,
    nonCompliantModules: 1
  }
}
```

### Weekly Compliance
```bash
GET /api/digital-transformation/weekly?semester=2024-1
Authorization: Bearer <token>

Response:
{
  success: true,
  data: {
    semester: "2024-1",
    weeklyData: [
      {
        weekNumber: 1,
        modules: [...],
        complianceRate: 90
      }
    ]
  }
}
```

---

## File Locations

### Pages
- Digital Transformation: `src/app/dashboard/digital-transformation/page.tsx`

### API Routes
- Report: `src/app/api/digital-transformation/report/route.ts`
- Weekly: `src/app/api/digital-transformation/weekly/route.ts`

### Shared Components
- Location: `src/components/shared/`
- Export: `src/components/shared/index.ts`

### UI Components (New)
- Command: `src/components/ui/command.tsx`
- Popover: `src/components/ui/popover.tsx`

---

## Testing Commands

```bash
# Development
npm run dev

# Build
npm run build

# Start production
npm run start

# Lint
npm run lint
```

---

## Common Issues & Solutions

### 1. Module not found errors
```bash
npm install
```

### 2. Type errors
```bash
# Check tsconfig.json
# Ensure all imports are correct
```

### 3. Build warnings
- Warnings shown are from existing code
- New components have no errors
- Safe to ignore warnings for now

---

## Database Tables Used

### Digital Transformation
- `sm_student` - Student information
- `sm_student_module` - Registered modules
- `am_module_teaching_complaince` - Compliance data
- `am_module_teaching_complaince_weekly` - Weekly data
- `am_module` - Module details

---

## Component Features

### SearchableSelect
- Single/Multi-select
- Async search
- Keyboard navigation
- Error states

### DataTable
- Sortable columns
- Pagination
- Row selection
- CSV export

### Modal
- Focus trap
- Keyboard ESC
- Backdrop blur
- Size variants

### Pagination
- First/Last buttons
- Ellipsis
- Responsive
- ARIA labels

### BarcodeGenerator
- QR codes
- Barcodes
- Download PNG
- Print support

---

## Dependencies Added

```json
{
  "cmdk": "^1.1.1",
  "@radix-ui/react-popover": "^1.1.15"
}
```

---

## Next Steps

1. Test digital transformation page
2. Test all shared components
3. Add unit tests (optional)
4. Add Storybook (optional)
5. Deploy to production

---

## Support

For detailed documentation, see:
- `IMPLEMENTATION_SUMMARY.md` - Full implementation details
- Component files - JSDoc comments
- Existing components - For patterns

---

**Last Updated**: October 14, 2025
