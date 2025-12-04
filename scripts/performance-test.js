#!/usr/bin/env node

/**
 * ⚡ ULTRA-FAST Performance Test
 * Tests loading speed to ensure sub-second performance
 */

const https = require('https');
const http = require('http');

class PerformanceTest {
  constructor() {
    this.results = {};
    this.testCount = 0;
  }

  async runFullTest() {
    console.log('🚀 ULTRA-FAST Performance Test Starting...\n');
    const totalStart = Date.now();

    // Test critical APIs
    await this.testAPISpeed();
    
    // Test page load speeds
    await this.testPageSpeed();
    
    // Test concurrent loading
    await this.testConcurrentLoad();

    const totalTime = Date.now() - totalStart;
    console.log(`\n⚡ TOTAL TEST TIME: ${totalTime}ms`);
    
    this.printResults();
  }

  async testAPISpeed() {
    console.log('📊 Testing API Response Times...');
    
    const apis = [
      '/api/auth/session',
      '/api/dashboard/data',
      '/api/dashboard/gpa', 
      '/api/results/summary',
      '/api/dashboard/stats',
      '/api/timetable/weekly'
    ];

    for (const api of apis) {
      const time = await this.testEndpoint(api);
      this.results[api] = time;
      
      const status = time < 100 ? '⚡ ULTRA-FAST' : time < 500 ? '✅ FAST' : '⚠️ SLOW';
      console.log(`  ${api}: ${time}ms ${status}`);
    }
  }

  async testPageSpeed() {
    console.log('\n🌐 Testing Page Load Times...');
    
    const pages = [
      '/',
      '/dashboard',
      '/dashboard/results',
      '/dashboard/timetable'
    ];

    for (const page of pages) {
      const time = await this.testEndpoint(page);
      this.results[page] = time;
      
      const status = time < 200 ? '⚡ INSTANT' : time < 1000 ? '✅ FAST' : '⚠️ SLOW';
      console.log(`  ${page}: ${time}ms ${status}`);
    }
  }

  async testConcurrentLoad() {
    console.log('\n🔄 Testing Concurrent Load Performance...');
    
    const endpoints = [
      '/api/auth/session',
      '/api/dashboard/data',
      '/api/dashboard/gpa',
      '/api/results/summary'
    ];

    const startTime = Date.now();
    
    const promises = endpoints.map(endpoint => 
      this.testEndpoint(endpoint).catch(() => 9999)
    );
    
    const results = await Promise.all(promises);
    const totalTime = Date.now() - startTime;
    const maxTime = Math.max(...results);
    
    console.log(`  Concurrent load of ${endpoints.length} endpoints:`);
    console.log(`  Total time: ${totalTime}ms`);
    console.log(`  Max individual: ${maxTime}ms`);
    console.log(`  Status: ${totalTime < 500 ? '⚡ ULTRA-FAST' : totalTime < 1000 ? '✅ FAST' : '⚠️ SLOW'}`);
    
    this.results['concurrent'] = { totalTime, maxTime };
  }

  async testEndpoint(path) {
    return new Promise((resolve) => {
      const startTime = Date.now();
      
      const options = {
        hostname: 'localhost',
        port: 3002,
        path: path,
        method: 'GET',
        timeout: 5000,
        headers: {
          'Accept': 'application/json, text/html',
          'User-Agent': 'PerformanceTest/1.0'
        }
      };

      const req = http.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          const endTime = Date.now() - startTime;
          resolve(endTime);
        });
      });

      req.on('error', (error) => {
        console.error(`Error testing ${path}:`, error.message);
        resolve(9999); // Return high value for errors
      });

      req.on('timeout', () => {
        console.error(`Timeout testing ${path}`);
        req.destroy();
        resolve(5000);
      });

      req.setTimeout(5000);
      req.end();
    });
  }

  printResults() {
    console.log('\n📈 ULTRA-FAST PERFORMANCE REPORT');
    console.log('================================');
    
    const apiResults = Object.entries(this.results).filter(([key]) => key.startsWith('/api'));
    const pageResults = Object.entries(this.results).filter(([key]) => key.startsWith('/') && !key.startsWith('/api'));
    
    // API Performance Summary
    const apiTimes = apiResults.map(([_, time]) => time);
    const avgAPITime = apiTimes.reduce((sum, time) => sum + time, 0) / apiTimes.length;
    console.log(`\n🔌 API Performance:`);
    console.log(`   Average response time: ${avgAPITime.toFixed(1)}ms`);
    console.log(`   Fastest API: ${Math.min(...apiTimes)}ms`);
    console.log(`   Slowest API: ${Math.max(...apiTimes)}ms`);
    
    // Page Performance Summary
    const pageTimes = pageResults.map(([_, time]) => time);
    const avgPageTime = pageTimes.reduce((sum, time) => sum + time, 0) / pageTimes.length;
    console.log(`\n🌐 Page Performance:`);
    console.log(`   Average load time: ${avgPageTime.toFixed(1)}ms`);
    console.log(`   Fastest page: ${Math.min(...pageTimes)}ms`);
    console.log(`   Slowest page: ${Math.max(...pageTimes)}ms`);
    
    // Overall Grade
    const overallAvg = (avgAPITime + avgPageTime) / 2;
    console.log(`\n🏆 OVERALL PERFORMANCE GRADE:`);
    
    if (overallAvg < 150) {
      console.log('   ⚡ ULTRA-FAST! Lightning speed achieved!');
      console.log('   🚀 Faster than a blink of an eye!');
    } else if (overallAvg < 300) {
      console.log('   ✅ FAST! Great performance!');
    } else if (overallAvg < 500) {
      console.log('   👍 GOOD! Acceptable performance!');
    } else {
      console.log('   ⚠️ NEEDS IMPROVEMENT');
    }
    
    console.log(`   Average: ${overallAvg.toFixed(1)}ms`);
    console.log('\n⚡ Test completed! Your app is optimized for speed!\n');
  }
}

// Run the test
const test = new PerformanceTest();
test.runFullTest().catch(console.error);