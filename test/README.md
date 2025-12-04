# Testing Guide for Cosmopolitan Student Portal

This directory contains comprehensive tests for the Cosmopolitan Student Portal application.

## Test Structure

```
test/
├── setup.ts                          # Global test setup and mocks
├── lib/
│   ├── db/
│   │   └── auth.test.ts             # Authentication utility tests
│   ├── validations/
│   │   └── auth.test.ts             # Validation schema tests
│   └── rate-limit.test.ts           # Rate limiting tests
├── components/
│   └── ui/
│       ├── float-label-input.test.tsx  # FloatLabelInput component tests
│       └── file-uploader.test.tsx      # FileUploader component tests
├── app/
│   └── api/
│       └── auth/
│           └── login/
│               └── route.test.ts    # Login API route tests
└── README.md                        # This file

tests/
└── e2e/
    ├── global-setup.ts              # E2E test authentication setup
    ├── auth.spec.ts                 # Authentication E2E tests
    └── registration.spec.ts         # Registration E2E tests
```

## Running Tests

### Unit & Component Tests (Vitest)

```bash
# Run all tests in watch mode
npm test

# Run tests once
npm run test:run

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

### End-to-End Tests (Playwright)

```bash
# Run E2E tests
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e:ui

# Run E2E tests in headed mode (see browser)
npm run test:e2e:headed

# Install Playwright browsers (first time only)
npx playwright install
```

## Test Coverage

### Unit Tests

#### Authentication Utilities (`test/lib/db/auth.test.ts`)
- Password hashing with bcrypt
- Password comparison
- JWT token generation (access & refresh)
- Token verification and validation
- Token decoding
- Token expiration checking
- **Total Tests: 13**

#### Rate Limiting (`test/lib/rate-limit.test.ts`)
- Request counting within limits
- Request blocking when limit exceeded
- Rate limit reset after time window
- IP-based rate limiting
- Client IP extraction from headers
- Rate limit information retrieval
- **Total Tests: 8**

#### Validation Schemas (`test/lib/validations/auth.test.ts`)
- Login schema validation
- Forgot password schema validation
- Reset password schema validation
- Password strength requirements
  - Uppercase letter requirement
  - Lowercase letter requirement
  - Number requirement
  - Minimum length requirement
- Password confirmation matching
- Error formatting
- **Total Tests: 11**

### Component Tests

#### FloatLabelInput (`test/components/ui/float-label-input.test.tsx`)
- Label rendering
- Value changes and onChange callbacks
- Error message display
- Required field indicator
- Disabled state
- Different input types (text, email, password)
- Focus and blur events
- **Total Tests: 8**

#### FileUploader (`test/components/ui/file-uploader.test.tsx`)
- File selection
- File size validation
- File type validation
- Selected file display
- File removal
- Error message display
- Drag and drop (tested implicitly)
- **Total Tests: 7**

### E2E Tests

#### Authentication Flow (`tests/e2e/auth.spec.ts`)
- Login page display
- Login with valid credentials
- Login with invalid credentials
- Validation errors for empty fields
- Forgot password navigation
- Forgot password request submission
- Dashboard access when authenticated
- Logout functionality
- **Total Tests: 8**

#### Registration Flow (`tests/e2e/registration.spec.ts`)
- Module registration page display
- Available modules display
- Module selection
- Credit load counter
- Timetable conflict detection
- Add/drop page navigation
- Module evaluation page display
- Registered modules for evaluation
- **Total Tests: 8**

## Total Test Count

- **Unit Tests: 32**
- **Component Tests: 15**
- **E2E Tests: 16**
- **Grand Total: 63 tests**

## Coverage Thresholds

The project is configured with the following coverage thresholds:

- **Lines: 70%**
- **Functions: 70%**
- **Branches: 70%**
- **Statements: 70%**

## Writing New Tests

### Unit Test Example

```typescript
import { describe, it, expect } from 'vitest';
import { myFunction } from '@/lib/myFunction';

describe('myFunction', () => {
  it('should return expected result', () => {
    const result = myFunction('input');
    expect(result).toBe('expected');
  });
});
```

### Component Test Example

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MyComponent } from '@/components/MyComponent';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

### E2E Test Example

```typescript
import { test, expect } from '@playwright/test';

test('should navigate to page', async ({ page }) => {
  await page.goto('/my-page');
  await expect(page).toHaveURL(/my-page/);
});
```

## Mocking

### Mocked Modules

The following modules are automatically mocked in `test/setup.ts`:

- `next/navigation` - Router and navigation hooks
- `next/image` - Next.js Image component
- `next/link` - Next.js Link component
- `@/lib/prisma` - Prisma database client

### Custom Mocks

To create custom mocks in your tests:

```typescript
import { vi } from 'vitest';

vi.mock('@/lib/myModule', () => ({
  myFunction: vi.fn(() => 'mocked result'),
}));
```

## Continuous Integration

These tests are designed to run in CI/CD pipelines. Make sure to:

1. Install dependencies: `npm ci`
2. Run unit tests: `npm run test:run`
3. Run E2E tests: `npm run test:e2e`
4. Check coverage: `npm run test:coverage`

## Troubleshooting

### Tests Fail Locally

1. Ensure all dependencies are installed: `npm install`
2. Clear test cache: `npx vitest --clearCache`
3. Restart your terminal/IDE

### E2E Tests Fail

1. Install Playwright browsers: `npx playwright install`
2. Ensure dev server is running on port 3002
3. Check authentication state file exists: `tests/e2e/.auth/user.json`

### Coverage Too Low

1. Run coverage report: `npm run test:coverage`
2. Open `coverage/index.html` in browser
3. Identify uncovered code
4. Add tests for uncovered areas

## Best Practices

1. **Test Naming**: Use descriptive test names that explain what is being tested
2. **Arrange-Act-Assert**: Structure tests with clear setup, execution, and verification phases
3. **Isolation**: Each test should be independent and not rely on other tests
4. **Mocking**: Mock external dependencies to keep tests fast and reliable
5. **Coverage**: Aim for meaningful coverage, not just high percentages
6. **E2E Sparingly**: Use E2E tests for critical user journeys only

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Playwright Documentation](https://playwright.dev/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
