#!/usr/bin/env node

/**
 * Pre-Deployment Checks
 *
 * This script runs comprehensive checks before deployment to ensure
 * the application is ready for production.
 *
 * Usage:
 *   node scripts/pre-deploy.js
 *   NODE_ENV=production node scripts/pre-deploy.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

/**
 * Execute a command and return the output
 */
function exec(command, options = {}) {
  try {
    return execSync(command, {
      encoding: 'utf-8',
      stdio: options.silent ? 'pipe' : 'inherit',
      ...options,
    });
  } catch (error) {
    if (!options.ignoreError) {
      throw error;
    }
    return null;
  }
}

/**
 * Check if a command exists
 */
function commandExists(command) {
  try {
    const isWindows = process.platform === 'win32';
    const whereCmd = isWindows ? 'where' : 'which';
    execSync(`${whereCmd} ${command}`, { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Print section header
 */
function printHeader(text) {
  console.log(`\n${colors.cyan}${'═'.repeat(50)}${colors.reset}`);
  console.log(`${colors.cyan}  ${text}${colors.reset}`);
  console.log(`${colors.cyan}${'═'.repeat(50)}${colors.reset}\n`);
}

/**
 * Print check result
 */
function printCheck(name, passed, message = '') {
  const icon = passed ? `${colors.green}✓${colors.reset}` : `${colors.red}✗${colors.reset}`;
  const status = passed ? `${colors.green}PASS${colors.reset}` : `${colors.red}FAIL${colors.reset}`;
  console.log(`${icon} ${name.padEnd(35)} ${status}`);
  if (message) {
    console.log(`  ${colors.yellow}→${colors.reset} ${message}`);
  }
}

/**
 * Main pre-deployment checks
 */
async function runPreDeployChecks() {
  console.log(`\n${colors.magenta}╔════════════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.magenta}║     Pre-Deployment Checks                      ║${colors.reset}`);
  console.log(`${colors.magenta}╚════════════════════════════════════════════════╝${colors.reset}`);

  const env = process.env.NODE_ENV || 'development';
  console.log(`\nEnvironment: ${colors.blue}${env}${colors.reset}`);
  console.log(`Date: ${new Date().toISOString()}\n`);

  let failedChecks = 0;
  let warningChecks = 0;

  // Check 1: Node.js version
  printHeader('1. Node.js Environment');
  try {
    const nodeVersion = process.version;
    const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
    const passed = majorVersion >= 18;
    printCheck('Node.js version', passed, `${nodeVersion} (requires >= 18.0.0)`);
    if (!passed) failedChecks++;
  } catch (error) {
    printCheck('Node.js version', false, error.message);
    failedChecks++;
  }

  // Check 2: Dependencies
  printHeader('2. Dependencies');
  try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf-8'));
    printCheck('package.json exists', true);

    // Check if node_modules exists
    const nodeModulesExists = fs.existsSync('node_modules');
    printCheck('node_modules installed', nodeModulesExists);
    if (!nodeModulesExists) {
      console.log(`  ${colors.yellow}→${colors.reset} Run 'npm install' to install dependencies`);
      failedChecks++;
    }

    // Check for security vulnerabilities
    try {
      console.log(`\n  ${colors.cyan}Checking for security vulnerabilities...${colors.reset}`);
      const auditOutput = exec('npm audit --json', { silent: true, ignoreError: true });
      if (auditOutput) {
        const audit = JSON.parse(auditOutput);
        const { vulnerabilities } = audit;
        const critical = vulnerabilities?.critical || 0;
        const high = vulnerabilities?.high || 0;

        if (critical > 0 || high > 0) {
          printCheck('Security audit', false, `Found ${critical} critical and ${high} high vulnerabilities`);
          if (env === 'production') {
            failedChecks++;
          } else {
            warningChecks++;
          }
        } else {
          printCheck('Security audit', true, 'No critical or high vulnerabilities');
        }
      }
    } catch (error) {
      printCheck('Security audit', false, 'Failed to run npm audit');
      warningChecks++;
    }
  } catch (error) {
    printCheck('Dependencies check', false, error.message);
    failedChecks++;
  }

  // Check 3: Environment variables
  printHeader('3. Environment Variables');
  try {
    const requiredVars = ['DATABASE_URL', 'JWT_SECRET', 'NODE_ENV'];
    let allPresent = true;

    for (const varName of requiredVars) {
      const isPresent = !!process.env[varName];
      printCheck(varName, isPresent);
      if (!isPresent) {
        allPresent = false;
        failedChecks++;
      }
    }

    // Production-specific checks
    if (env === 'production') {
      const prodVars = ['SENTRY_DSN', 'NEXT_PUBLIC_API_URL'];
      for (const varName of prodVars) {
        const isPresent = !!process.env[varName];
        if (!isPresent) {
          printCheck(varName, false, 'Recommended for production');
          warningChecks++;
        }
      }
    }
  } catch (error) {
    printCheck('Environment variables', false, error.message);
    failedChecks++;
  }

  // Check 4: Database connection
  printHeader('4. Database');
  try {
    // Check if Prisma is available
    const prismaExists = commandExists('prisma') || commandExists('npx');
    printCheck('Prisma CLI available', prismaExists);

    if (prismaExists) {
      // Check Prisma schema
      const schemaExists = fs.existsSync('prisma/schema.prisma');
      printCheck('Prisma schema exists', schemaExists);

      if (schemaExists) {
        // Generate Prisma client
        console.log(`\n  ${colors.cyan}Generating Prisma Client...${colors.reset}`);
        exec('npx prisma generate', { silent: false });
        printCheck('Prisma Client generated', true);

        // Check migration status (only if DATABASE_URL is set)
        if (process.env.DATABASE_URL) {
          try {
            console.log(`\n  ${colors.cyan}Checking migration status...${colors.reset}`);
            const status = exec('npx prisma migrate status', { silent: true, ignoreError: true });
            if (status && status.includes('Database is up to date')) {
              printCheck('Database migrations', true, 'All migrations applied');
            } else {
              printCheck('Database migrations', false, 'Pending migrations detected');
              if (env === 'production') {
                failedChecks++;
              } else {
                warningChecks++;
              }
            }
          } catch (error) {
            printCheck('Migration status check', false, 'Could not verify migration status');
            warningChecks++;
          }
        }
      } else {
        failedChecks++;
      }
    } else {
      failedChecks++;
    }
  } catch (error) {
    printCheck('Database checks', false, error.message);
    failedChecks++;
  }

  // Check 5: Build test
  printHeader('5. Build Test');
  try {
    console.log(`\n  ${colors.cyan}Running Next.js build...${colors.reset}\n`);
    exec('npm run build', { silent: false });
    printCheck('Next.js build', true);
  } catch (error) {
    printCheck('Next.js build', false, 'Build failed - check errors above');
    failedChecks++;
  }

  // Check 6: Tests
  printHeader('6. Tests');
  try {
    // Check if test files exist
    const testFiles = [
      'test',
      'tests',
      '__tests__',
      'src/**/*.test.ts',
      'src/**/*.spec.ts',
    ];

    let hasTests = false;
    for (const pattern of testFiles) {
      if (fs.existsSync(pattern)) {
        hasTests = true;
        break;
      }
    }

    if (hasTests || env !== 'production') {
      console.log(`\n  ${colors.cyan}Running unit tests...${colors.reset}\n`);
      try {
        exec('npm run test:run', { silent: false });
        printCheck('Unit tests', true);
      } catch (error) {
        printCheck('Unit tests', false, 'Tests failed');
        failedChecks++;
      }
    } else {
      printCheck('Unit tests', true, 'No tests found (skipped)');
    }
  } catch (error) {
    printCheck('Tests', false, error.message);
    if (env === 'production') {
      failedChecks++;
    } else {
      warningChecks++;
    }
  }

  // Check 7: TypeScript compilation
  printHeader('7. TypeScript');
  try {
    if (fs.existsSync('tsconfig.json')) {
      console.log(`\n  ${colors.cyan}Checking TypeScript compilation...${colors.reset}\n`);
      exec('npx tsc --noEmit', { silent: false });
      printCheck('TypeScript compilation', true);
    } else {
      printCheck('TypeScript config', false, 'tsconfig.json not found');
    }
  } catch (error) {
    printCheck('TypeScript compilation', false, 'Type errors found');
    failedChecks++;
  }

  // Check 8: Linting
  printHeader('8. Linting');
  try {
    console.log(`\n  ${colors.cyan}Running ESLint...${colors.reset}\n`);
    exec('npm run lint', { silent: false });
    printCheck('ESLint', true);
  } catch (error) {
    printCheck('ESLint', false, 'Linting errors found');
    if (env === 'production') {
      failedChecks++;
    } else {
      warningChecks++;
    }
  }

  // Check 9: Git status (if in git repo)
  printHeader('9. Git Status');
  try {
    if (fs.existsSync('.git')) {
      const status = exec('git status --porcelain', { silent: true });
      const isClean = !status || status.trim() === '';
      printCheck('Working directory', isClean, isClean ? 'Clean' : 'Uncommitted changes');

      const branch = exec('git rev-parse --abbrev-ref HEAD', { silent: true }).trim();
      console.log(`  Current branch: ${colors.blue}${branch}${colors.reset}`);

      const commit = exec('git rev-parse --short HEAD', { silent: true }).trim();
      console.log(`  Current commit: ${colors.blue}${commit}${colors.reset}`);

      if (!isClean && env === 'production') {
        warningChecks++;
      }
    } else {
      printCheck('Git repository', false, 'Not a git repository');
    }
  } catch (error) {
    printCheck('Git status', false, error.message);
  }

  // Summary
  printHeader('Summary');

  const totalChecks = 9;
  const passedChecks = totalChecks - failedChecks;

  console.log(`Total checks: ${colors.blue}${totalChecks}${colors.reset}`);
  console.log(`Passed: ${colors.green}${passedChecks}${colors.reset}`);
  console.log(`Failed: ${colors.red}${failedChecks}${colors.reset}`);
  console.log(`Warnings: ${colors.yellow}${warningChecks}${colors.reset}\n`);

  if (failedChecks > 0) {
    console.log(`${colors.red}✗ Pre-deployment checks FAILED${colors.reset}`);
    console.log(`  ${failedChecks} check(s) failed. Please fix the issues before deploying.\n`);
    process.exit(1);
  } else if (warningChecks > 0) {
    console.log(`${colors.yellow}⚠ Pre-deployment checks PASSED with warnings${colors.reset}`);
    console.log(`  ${warningChecks} warning(s) found. Review before deploying to production.\n`);
    if (env === 'production') {
      console.log(`${colors.red}✗ Cannot deploy to production with warnings${colors.reset}\n`);
      process.exit(1);
    }
    process.exit(0);
  } else {
    console.log(`${colors.green}✓ All pre-deployment checks PASSED${colors.reset}`);
    console.log(`  Ready for deployment!\n`);
    process.exit(0);
  }
}

// Run the checks
runPreDeployChecks().catch((error) => {
  console.error(`\n${colors.red}Fatal error during pre-deployment checks:${colors.reset}`, error);
  process.exit(1);
});
