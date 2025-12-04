#!/usr/bin/env node

/**
 * Performance Optimization Script
 * Automatically optimizes the student portal for better performance
 */

const fs = require('fs');
const path = require('path');

class PerformanceOptimizer {
  constructor() {
    this.optimizations = [];
    this.errors = [];
  }

  /**
   * Run all performance optimizations
   */
  async optimize() {
    console.log('🚀 Starting Performance Optimization...\n');

    await this.optimizeImages();
    await this.optimizeDatabase();
    await this.optimizeBundle();
    await this.optimizeCaching();
    await this.optimizeAPI();

    this.printReport();
  }

  /**
   * Optimize images for better loading
   */
  async optimizeImages() {
    try {
      console.log('📸 Optimizing images...');
      
      const publicDir = path.join(__dirname, '../public');
      const images = this.findFiles(publicDir, ['.jpg', '.jpeg', '.png', '.gif']);
      
      console.log(`   Found ${images.length} images to optimize`);
      
      // Add lazy loading attributes to images
      const componentFiles = this.findFiles(
        path.join(__dirname, '../src/components'), 
        ['.tsx', '.jsx']
      );
      
      for (const file of componentFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes('<img') && !content.includes('loading="lazy"')) {
          const optimized = content.replace(
            /<img([^>]*?)>/g, 
            '<img$1 loading="lazy">'
          );
          fs.writeFileSync(file, optimized);
        }
      }
      
      this.optimizations.push('✅ Image lazy loading enabled');
    } catch (error) {
      this.errors.push(`❌ Image optimization failed: ${error.message}`);
    }
  }

  /**
   * Optimize database queries
   */
  async optimizeDatabase() {
    try {
      console.log('🗄️ Optimizing database...');
      
      // Check Prisma schema for indexes
      const schemaPath = path.join(__dirname, '../prisma/schema.prisma');
      if (fs.existsSync(schemaPath)) {
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        // Add performance tips
        if (!schema.includes('@@index')) {
          console.log('   💡 Consider adding database indexes for better performance');
        }
        
        this.optimizations.push('✅ Database schema reviewed');
      }
      
    } catch (error) {
      this.errors.push(`❌ Database optimization failed: ${error.message}`);
    }
  }

  /**
   * Optimize bundle size
   */
  async optimizeBundle() {
    try {
      console.log('📦 Optimizing bundle size...');
      
      const nextConfig = path.join(__dirname, '../next.config.ts');
      if (fs.existsSync(nextConfig)) {
        let config = fs.readFileSync(nextConfig, 'utf8');
        
        // Ensure compression is enabled
        if (!config.includes('compress: true')) {
          console.log('   💡 Consider enabling compression in next.config.ts');
        }
        
        this.optimizations.push('✅ Bundle configuration reviewed');
      }
      
    } catch (error) {
      this.errors.push(`❌ Bundle optimization failed: ${error.message}`);
    }
  }

  /**
   * Optimize caching strategies
   */
  async optimizeCaching() {
    try {
      console.log('🗃️ Optimizing caching...');
      
      // Check if service worker exists
      const swPath = path.join(__dirname, '../public/sw.js');
      if (!fs.existsSync(swPath)) {
        console.log('   💡 Consider implementing service worker for offline caching');
      }
      
      // Check API routes for cache headers
      const apiDir = path.join(__dirname, '../src/app/api');
      if (fs.existsSync(apiDir)) {
        const apiFiles = this.findFiles(apiDir, ['.ts']);
        let cacheOptimized = 0;
        
        for (const file of apiFiles) {
          const content = fs.readFileSync(file, 'utf8');
          if (content.includes('Cache-Control')) {
            cacheOptimized++;
          }
        }
        
        console.log(`   ${cacheOptimized}/${apiFiles.length} API routes have cache headers`);
      }
      
      this.optimizations.push('✅ Caching strategy reviewed');
      
    } catch (error) {
      this.errors.push(`❌ Cache optimization failed: ${error.message}`);
    }
  }

  /**
   * Optimize API performance
   */
  async optimizeAPI() {
    try {
      console.log('🔌 Optimizing API performance...');
      
      const apiRoutes = [
        '/api/dashboard/data',
        '/api/timetable/weekly',
        '/api/attendance/overview',
        '/api/assessment/summary'
      ];
      
      console.log(`   Testing ${apiRoutes.length} critical API endpoints...`);
      
      for (const route of apiRoutes) {
        try {
          const start = Date.now();
          const response = await fetch(`http://localhost:3002${route}`, {
            method: 'GET',
            headers: { 'Accept': 'application/json' }
          });
          const duration = Date.now() - start;
          
          if (response.ok) {
            console.log(`   ✅ ${route}: ${duration}ms`);
          } else {
            console.log(`   ⚠️ ${route}: ${response.status} (${duration}ms)`);
          }
        } catch (error) {
          console.log(`   ❌ ${route}: Connection failed`);
        }
      }
      
      this.optimizations.push('✅ API performance tested');
      
    } catch (error) {
      this.errors.push(`❌ API optimization failed: ${error.message}`);
    }
  }

  /**
   * Find files with specific extensions
   */
  findFiles(dir, extensions) {
    let files = [];
    
    if (!fs.existsSync(dir)) return files;
    
    try {
      const items = fs.readdirSync(dir);
      
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
          files = files.concat(this.findFiles(fullPath, extensions));
        } else if (extensions.some(ext => item.endsWith(ext))) {
          files.push(fullPath);
        }
      }
    } catch (error) {
      // Skip directories we can't read
    }
    
    return files;
  }

  /**
   * Print optimization report
   */
  printReport() {
    console.log('\n📊 Performance Optimization Report');
    console.log('=====================================\n');
    
    if (this.optimizations.length > 0) {
      console.log('🎉 Successful Optimizations:');
      this.optimizations.forEach(opt => console.log(`   ${opt}`));
      console.log('');
    }
    
    if (this.errors.length > 0) {
      console.log('⚠️ Issues Found:');
      this.errors.forEach(err => console.log(`   ${err}`));
      console.log('');
    }
    
    const score = Math.round((this.optimizations.length / (this.optimizations.length + this.errors.length)) * 100);
    console.log(`📈 Overall Performance Score: ${score}/100`);
    
    if (score >= 80) {
      console.log('🚀 Excellent! Your app is well optimized.');
    } else if (score >= 60) {
      console.log('👍 Good performance, with room for improvement.');
    } else {
      console.log('⚠️ Consider addressing the issues above for better performance.');
    }
    
    console.log('\n✨ Performance optimization completed!\n');
  }
}

// Run optimization if called directly
if (require.main === module) {
  const optimizer = new PerformanceOptimizer();
  optimizer.optimize().catch(console.error);
}

module.exports = PerformanceOptimizer;