#!/usr/bin/env node

/**
 * Application Health Check
 *
 * This script performs health checks on the deployed application
 * to verify it's running correctly.
 *
 * Usage:
 *   node scripts/health-check.js
 *   API_URL=https://your-app.com node scripts/health-check.js
 */

const https = require('https');
const http = require('http');

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

/**
 * Make an HTTP/HTTPS request
 */
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const client = urlObj.protocol === 'https:' ? https : http;

    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: options.headers || {},
      timeout: options.timeout || 10000,
    };

    const startTime = Date.now();

    const req = client.request(requestOptions, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        const responseTime = Date.now() - startTime;
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
          responseTime,
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

/**
 * Print check result
 */
function printCheck(name, passed, message = '', responseTime = null) {
  const icon = passed ? `${colors.green}✓${colors.reset}` : `${colors.red}✗${colors.reset}`;
  const status = passed ? `${colors.green}PASS${colors.reset}` : `${colors.red}FAIL${colors.reset}`;
  let line = `${icon} ${name.padEnd(40)} ${status}`;

  if (responseTime !== null) {
    const timeColor = responseTime < 500 ? colors.green : responseTime < 1000 ? colors.yellow : colors.red;
    line += ` ${timeColor}${responseTime}ms${colors.reset}`;
  }

  console.log(line);

  if (message) {
    console.log(`  ${colors.yellow}→${colors.reset} ${message}`);
  }
}

/**
 * Main health check function
 */
async function runHealthChecks() {
  console.log(`\n${colors.cyan}═══════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}  Application Health Check${colors.reset}`);
  console.log(`${colors.cyan}═══════════════════════════════════════════${colors.reset}\n`);

  const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  console.log(`Target URL: ${colors.blue}${apiUrl}${colors.reset}`);
  console.log(`Time: ${new Date().toISOString()}\n`);

  let failedChecks = 0;
  const checks = [];

  // Check 1: Root endpoint (homepage)
  console.log(`${colors.cyan}1. Application Availability${colors.reset}\n`);
  try {
    const response = await makeRequest(apiUrl);
    const passed = response.statusCode === 200 || response.statusCode === 307;
    printCheck('Homepage accessible', passed, `Status: ${response.statusCode}`, response.responseTime);

    if (!passed) failedChecks++;

    checks.push({
      name: 'Homepage',
      passed,
      statusCode: response.statusCode,
      responseTime: response.responseTime,
    });
  } catch (error) {
    printCheck('Homepage accessible', false, error.message);
    failedChecks++;
    checks.push({
      name: 'Homepage',
      passed: false,
      error: error.message,
    });
  }

  // Check 2: Health endpoint
  console.log(`\n${colors.cyan}2. Health Endpoint${colors.reset}\n`);
  try {
    const response = await makeRequest(`${apiUrl}/api/health`);
    const passed = response.statusCode === 200;

    let healthData = null;
    try {
      healthData = JSON.parse(response.body);
    } catch {
      // Not JSON, that's okay
    }

    printCheck('Health endpoint', passed, `Status: ${response.statusCode}`, response.responseTime);

    if (healthData) {
      console.log(`  ${colors.cyan}→${colors.reset} Status: ${healthData.status || 'unknown'}`);
      console.log(`  ${colors.cyan}→${colors.reset} Timestamp: ${healthData.timestamp || 'N/A'}`);

      if (healthData.database) {
        const dbStatus = healthData.database.connected ? 'connected' : 'disconnected';
        const dbColor = healthData.database.connected ? colors.green : colors.red;
        console.log(`  ${colors.cyan}→${colors.reset} Database: ${dbColor}${dbStatus}${colors.reset}`);
      }
    }

    if (!passed) failedChecks++;

    checks.push({
      name: 'Health Endpoint',
      passed,
      statusCode: response.statusCode,
      responseTime: response.responseTime,
      data: healthData,
    });
  } catch (error) {
    printCheck('Health endpoint', false, error.message);
    failedChecks++;
    checks.push({
      name: 'Health Endpoint',
      passed: false,
      error: error.message,
    });
  }

  // Check 3: API endpoints
  console.log(`\n${colors.cyan}3. API Endpoints${colors.reset}\n`);

  const apiEndpoints = [
    { path: '/api/auth/session', name: 'Auth Session', expectedStatus: [200, 401] },
  ];

  for (const endpoint of apiEndpoints) {
    try {
      const response = await makeRequest(`${apiUrl}${endpoint.path}`);
      const passed = endpoint.expectedStatus.includes(response.statusCode);
      printCheck(endpoint.name, passed, `Status: ${response.statusCode}`, response.responseTime);

      if (!passed) failedChecks++;

      checks.push({
        name: endpoint.name,
        passed,
        statusCode: response.statusCode,
        responseTime: response.responseTime,
      });
    } catch (error) {
      printCheck(endpoint.name, false, error.message);
      failedChecks++;
      checks.push({
        name: endpoint.name,
        passed: false,
        error: error.message,
      });
    }
  }

  // Check 4: Static assets
  console.log(`\n${colors.cyan}4. Static Assets${colors.reset}\n`);

  const staticAssets = [
    { path: '/manifest.json', name: 'PWA Manifest' },
    { path: '/favicon.ico', name: 'Favicon' },
  ];

  for (const asset of staticAssets) {
    try {
      const response = await makeRequest(`${apiUrl}${asset.path}`);
      const passed = response.statusCode === 200;
      printCheck(asset.name, passed, `Status: ${response.statusCode}`, response.responseTime);

      checks.push({
        name: asset.name,
        passed,
        statusCode: response.statusCode,
        responseTime: response.responseTime,
      });
    } catch (error) {
      printCheck(asset.name, false, error.message);
      checks.push({
        name: asset.name,
        passed: false,
        error: error.message,
      });
    }
  }

  // Check 5: Response time analysis
  console.log(`\n${colors.cyan}5. Performance Metrics${colors.reset}\n`);

  const responseTimes = checks.filter(c => c.responseTime).map(c => c.responseTime);

  if (responseTimes.length > 0) {
    const avgResponseTime = Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length);
    const maxResponseTime = Math.max(...responseTimes);
    const minResponseTime = Math.min(...responseTimes);

    const avgColor = avgResponseTime < 500 ? colors.green : avgResponseTime < 1000 ? colors.yellow : colors.red;
    const maxColor = maxResponseTime < 1000 ? colors.green : maxResponseTime < 2000 ? colors.yellow : colors.red;

    console.log(`  Average response time: ${avgColor}${avgResponseTime}ms${colors.reset}`);
    console.log(`  Min response time: ${colors.green}${minResponseTime}ms${colors.reset}`);
    console.log(`  Max response time: ${maxColor}${maxResponseTime}ms${colors.reset}`);

    // Performance check
    const performancePassed = avgResponseTime < 1000;
    printCheck('Average response time < 1s', performancePassed, `${avgResponseTime}ms`);

    if (!performancePassed) failedChecks++;
  }

  // Check 6: SSL certificate (if HTTPS)
  if (apiUrl.startsWith('https://')) {
    console.log(`\n${colors.cyan}6. SSL Certificate${colors.reset}\n`);

    try {
      const urlObj = new URL(apiUrl);

      const options = {
        hostname: urlObj.hostname,
        port: 443,
        method: 'GET',
        agent: false,
      };

      await new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
          const cert = res.socket.getPeerCertificate();

          if (cert && Object.keys(cert).length > 0) {
            const validTo = new Date(cert.valid_to);
            const daysUntilExpiry = Math.floor((validTo - new Date()) / (1000 * 60 * 60 * 24));

            const expiryPassed = daysUntilExpiry > 7;
            printCheck('SSL certificate valid', true, `Expires: ${validTo.toISOString().split('T')[0]}`);
            printCheck('SSL expiry > 7 days', expiryPassed, `${daysUntilExpiry} days remaining`);

            console.log(`  ${colors.cyan}→${colors.reset} Issuer: ${cert.issuer.O || 'Unknown'}`);
            console.log(`  ${colors.cyan}→${colors.reset} Subject: ${cert.subject.CN || 'Unknown'}`);

            if (!expiryPassed) failedChecks++;
          } else {
            printCheck('SSL certificate', false, 'No certificate found');
            failedChecks++;
          }

          resolve();
        });

        req.on('error', (error) => {
          printCheck('SSL certificate', false, error.message);
          failedChecks++;
          resolve();
        });

        req.end();
      });
    } catch (error) {
      printCheck('SSL certificate', false, error.message);
      failedChecks++;
    }
  }

  // Summary
  console.log(`\n${colors.cyan}═══════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}  Summary${colors.reset}`);
  console.log(`${colors.cyan}═══════════════════════════════════════════${colors.reset}\n`);

  const totalChecks = checks.length + (responseTimes.length > 0 ? 1 : 0);
  const passedChecks = totalChecks - failedChecks;

  console.log(`Total checks: ${colors.blue}${totalChecks}${colors.reset}`);
  console.log(`Passed: ${colors.green}${passedChecks}${colors.reset}`);
  console.log(`Failed: ${colors.red}${failedChecks}${colors.reset}\n`);

  if (failedChecks > 0) {
    console.log(`${colors.red}✗ Health check FAILED${colors.reset}`);
    console.log(`  ${failedChecks} check(s) failed\n`);
    process.exit(1);
  } else {
    console.log(`${colors.green}✓ Health check PASSED${colors.reset}`);
    console.log(`  All systems operational\n`);
    process.exit(0);
  }
}

// Create health endpoint if it doesn't exist
function createHealthEndpoint() {
  const content = `import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export async function GET(request: NextRequest) {
  try {
    // Check database connection
    let databaseConnected = false;
    try {
      await prisma.$queryRaw\`SELECT 1\`;
      databaseConnected = true;
    } catch (error) {
      console.error('Database health check failed:', error);
    }

    const health = {
      status: databaseConnected ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: {
        connected: databaseConnected,
      },
      memory: {
        heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
      },
    };

    return NextResponse.json(health, {
      status: databaseConnected ? 200 : 503,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
`;

  console.log(`\n${colors.cyan}Health endpoint template:${colors.reset}\n`);
  console.log(`Create the following file at: ${colors.yellow}src/app/api/health/route.ts${colors.reset}\n`);
  console.log(content);
}

// Run health checks
runHealthChecks().catch((error) => {
  console.error(`\n${colors.red}Fatal error during health checks:${colors.reset}`, error);
  process.exit(1);
});
