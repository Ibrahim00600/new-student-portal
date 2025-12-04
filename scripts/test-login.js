/**
 * Test script for the login API endpoint
 * Tests authentication with the updated password
 */

const API_URL = 'http://localhost:3002/api/auth/login';

// Test credentials
const testCases = [
  {
    name: 'Login with email',
    credentials: {
      identifier: 'khalfani0003@cosmopolitan.edu.ng',
      password: 'Test@123',
      rememberMe: false
    }
  },
  {
    name: 'Login with username',
    credentials: {
      identifier: 'khalfani0003',
      password: 'Test@123',
      rememberMe: false
    }
  },
  {
    name: 'Login with StudentID',
    credentials: {
      identifier: '23C-SCT-SENG-0003',
      password: 'Test@123',
      rememberMe: true
    }
  },
  {
    name: 'Login with wrong password (should fail)',
    credentials: {
      identifier: 'khalfani0003@cosmopolitan.edu.ng',
      password: 'WrongPassword123',
      rememberMe: false
    }
  }
];

async function testLogin(testCase) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`TEST: ${testCase.name}`);
  console.log(`${'='.repeat(60)}`);
  console.log(`Identifier: ${testCase.credentials.identifier}`);
  console.log(`Password: ${testCase.credentials.password}`);
  console.log(`Remember Me: ${testCase.credentials.rememberMe}`);
  console.log('');

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testCase.credentials),
    });

    const data = await response.json();
    const cookies = response.headers.get('set-cookie');

    console.log(`Status: ${response.status} ${response.statusText}`);
    console.log('');

    if (response.ok) {
      console.log('✓ LOGIN SUCCESSFUL');
      console.log('');
      console.log('Response Data:');
      console.log(JSON.stringify(data, null, 2));

      if (cookies) {
        console.log('');
        console.log('Cookies Set:');
        console.log(cookies);
      }
    } else {
      console.log('✗ LOGIN FAILED');
      console.log('');
      console.log('Error Response:');
      console.log(JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.log('✗ REQUEST ERROR');
    console.log('');
    console.log(`Error: ${error.message}`);

    if (error.cause) {
      console.log('');
      console.log('Possible causes:');
      console.log('- Server is not running on http://localhost:3002');
      console.log('- Network connection issue');
      console.log('- CORS configuration issue');
    }
  }
}

async function runTests() {
  console.log('\n');
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║          LOGIN API TEST SUITE                              ║');
  console.log('║          Testing: http://localhost:3002/api/auth/login    ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  for (const testCase of testCases) {
    await testLogin(testCase);
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log('\n');
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║          TEST SUITE COMPLETED                              ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log('\n');
}

// Run the tests
runTests().catch(error => {
  console.error('Test suite error:', error);
  process.exit(1);
});
