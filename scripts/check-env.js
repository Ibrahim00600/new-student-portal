#!/usr/bin/env node

/**
 * Environment Variable Checker
 *
 * This script validates that all required environment variables are set
 * before deployment or during CI/CD pipeline execution.
 *
 * Usage:
 *   node scripts/check-env.js
 *   NODE_ENV=production node scripts/check-env.js
 */

const fs = require('fs');
const path = require('path');

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

// Required environment variables for all environments
const requiredVars = [
  { name: 'DATABASE_URL', description: 'MySQL database connection URL' },
  { name: 'JWT_SECRET', description: 'Secret key for JWT token signing' },
  { name: 'NODE_ENV', description: 'Environment (development, staging, production)' },
];

// Optional but recommended environment variables
const optionalVars = [
  { name: 'NEXT_PUBLIC_API_URL', description: 'Public API URL for client-side requests' },
  { name: 'JWT_ACCESS_EXPIRY', description: 'JWT access token expiry time (default: 24h)' },
  { name: 'JWT_REFRESH_EXPIRY', description: 'JWT refresh token expiry time (default: 7d)' },
  { name: 'SENTRY_DSN', description: 'Sentry error tracking DSN' },
  { name: 'VERCEL_URL', description: 'Vercel deployment URL (auto-set by Vercel)' },
];

// Production-specific required variables
const productionVars = [
  { name: 'SENTRY_DSN', description: 'Error tracking is required in production' },
];

/**
 * Check if a string appears to be a valid environment variable value
 */
function isValidValue(value) {
  if (!value) return false;
  if (value === 'undefined') return false;
  if (value === 'null') return false;
  if (value.trim() === '') return false;
  return true;
}

/**
 * Validate DATABASE_URL format
 */
function validateDatabaseUrl(url) {
  if (!url) return false;

  // Check for MySQL format: mysql://user:password@host:port/database
  const mysqlPattern = /^mysql:\/\/[^:]+:[^@]+@[^:]+:\d+\/[^/]+$/;

  if (!mysqlPattern.test(url)) {
    console.warn(`${colors.yellow}⚠ DATABASE_URL format may be invalid${colors.reset}`);
    console.warn(`  Expected format: mysql://user:password@host:port/database`);
    return false;
  }

  return true;
}

/**
 * Validate JWT_SECRET strength
 */
function validateJwtSecret(secret) {
  if (!secret) return false;

  if (secret.length < 32) {
    console.warn(`${colors.yellow}⚠ JWT_SECRET is too short (should be at least 32 characters)${colors.reset}`);
    return false;
  }

  // Check if it's a common/default secret
  const commonSecrets = ['secret', 'test', 'dev', 'development', 'changeme'];
  const lowerSecret = secret.toLowerCase();

  if (commonSecrets.some(common => lowerSecret.includes(common))) {
    if (process.env.NODE_ENV === 'production') {
      console.error(`${colors.red}✗ JWT_SECRET appears to be a common/default value in production!${colors.reset}`);
      return false;
    } else {
      console.warn(`${colors.yellow}⚠ JWT_SECRET appears to be a common/default value${colors.reset}`);
    }
  }

  return true;
}

/**
 * Main validation function
 */
function checkEnvironment() {
  console.log(`\n${colors.cyan}═══════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}  Environment Variable Validation${colors.reset}`);
  console.log(`${colors.cyan}═══════════════════════════════════════════${colors.reset}\n`);

  const env = process.env.NODE_ENV || 'development';
  console.log(`Environment: ${colors.blue}${env}${colors.reset}\n`);

  let hasErrors = false;
  let hasWarnings = false;

  // Check required variables
  console.log(`${colors.cyan}Required Variables:${colors.reset}`);
  requiredVars.forEach(({ name, description }) => {
    const value = process.env[name];
    const isValid = isValidValue(value);

    if (isValid) {
      console.log(`${colors.green}✓${colors.reset} ${name.padEnd(25)} ${colors.green}SET${colors.reset}`);

      // Additional validation for specific variables
      if (name === 'DATABASE_URL' && !validateDatabaseUrl(value)) {
        hasWarnings = true;
      }
      if (name === 'JWT_SECRET' && !validateJwtSecret(value)) {
        if (env === 'production') {
          hasErrors = true;
        } else {
          hasWarnings = true;
        }
      }
    } else {
      console.log(`${colors.red}✗${colors.reset} ${name.padEnd(25)} ${colors.red}MISSING${colors.reset}`);
      console.log(`  ${colors.red}→${colors.reset} ${description}`);
      hasErrors = true;
    }
  });

  // Check production-specific variables
  if (env === 'production') {
    console.log(`\n${colors.cyan}Production-Specific Variables:${colors.reset}`);
    productionVars.forEach(({ name, description }) => {
      const value = process.env[name];
      const isValid = isValidValue(value);

      if (isValid) {
        console.log(`${colors.green}✓${colors.reset} ${name.padEnd(25)} ${colors.green}SET${colors.reset}`);
      } else {
        console.log(`${colors.red}✗${colors.reset} ${name.padEnd(25)} ${colors.red}MISSING${colors.reset}`);
        console.log(`  ${colors.red}→${colors.reset} ${description}`);
        hasErrors = true;
      }
    });
  }

  // Check optional variables
  console.log(`\n${colors.cyan}Optional Variables:${colors.reset}`);
  optionalVars.forEach(({ name, description }) => {
    const value = process.env[name];
    const isValid = isValidValue(value);

    if (isValid) {
      console.log(`${colors.green}✓${colors.reset} ${name.padEnd(25)} ${colors.green}SET${colors.reset}`);
    } else {
      console.log(`${colors.yellow}○${colors.reset} ${name.padEnd(25)} ${colors.yellow}NOT SET${colors.reset}`);
      console.log(`  ${colors.yellow}→${colors.reset} ${description}`);
    }
  });

  // Check for .env file
  console.log(`\n${colors.cyan}Environment Files:${colors.reset}`);
  const envFiles = ['.env', '.env.local', '.env.production', '.env.staging'];
  envFiles.forEach(file => {
    const filePath = path.join(process.cwd(), file);
    if (fs.existsSync(filePath)) {
      console.log(`${colors.green}✓${colors.reset} ${file.padEnd(25)} ${colors.green}EXISTS${colors.reset}`);
    } else {
      console.log(`${colors.yellow}○${colors.reset} ${file.padEnd(25)} ${colors.yellow}NOT FOUND${colors.reset}`);
    }
  });

  // Summary
  console.log(`\n${colors.cyan}═══════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}  Summary${colors.reset}`);
  console.log(`${colors.cyan}═══════════════════════════════════════════${colors.reset}\n`);

  if (hasErrors) {
    console.log(`${colors.red}✗ Validation FAILED${colors.reset}`);
    console.log(`  Missing required environment variables\n`);
    process.exit(1);
  } else if (hasWarnings) {
    console.log(`${colors.yellow}⚠ Validation PASSED with warnings${colors.reset}`);
    console.log(`  Some variables need attention\n`);
    if (env === 'production') {
      console.log(`${colors.red}✗ Cannot proceed to production with warnings${colors.reset}\n`);
      process.exit(1);
    }
    process.exit(0);
  } else {
    console.log(`${colors.green}✓ Validation PASSED${colors.reset}`);
    console.log(`  All required variables are set\n`);
    process.exit(0);
  }
}

// Run the check
try {
  checkEnvironment();
} catch (error) {
  console.error(`\n${colors.red}Error during environment check:${colors.reset}`, error.message);
  process.exit(1);
}
