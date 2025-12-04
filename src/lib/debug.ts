/**
 * Debug utilities for troubleshooting
 */

export const debugAPI = async (endpoint: string) => {
  try {
    console.log(`[DEBUG] Testing ${endpoint}...`);
    
    const response = await fetch(endpoint, {
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
      }
    });
    
    console.log(`[DEBUG] ${endpoint} - Status:`, response.status);
    console.log(`[DEBUG] ${endpoint} - Headers:`, Object.fromEntries(response.headers.entries()));
    
    const data = await response.json();
    console.log(`[DEBUG] ${endpoint} - Response:`, data);
    
    return { ok: response.ok, status: response.status, data };
  } catch (error) {
    console.error(`[DEBUG] ${endpoint} - Error:`, error);
    return { ok: false, error: error.message };
  }
};

export const testAllAPIs = async () => {
  console.log('🔍 Testing all critical APIs...');
  
  const apis = [
    '/api/auth/session',
    '/api/dashboard/data', 
    '/api/dashboard/gpa',
    '/api/results/summary',
    '/api/timetable/weekly'
  ];
  
  const results = {};
  
  for (const api of apis) {
    results[api] = await debugAPI(api);
    await new Promise(resolve => setTimeout(resolve, 100)); // Small delay
  }
  
  console.log('📊 API Test Results:', results);
  return results;
};

// Global debug function
if (typeof window !== 'undefined') {
  (window as any).debugStudentPortal = {
    testAPIs: testAllAPIs,
    testAPI: debugAPI,
  };
}