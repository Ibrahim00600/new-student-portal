import { PrismaClient } from '../src/generated/prisma';

const prisma = new PrismaClient();

async function testConnection() {
  try {
    console.log('Testing database connection...');

    // Test basic connection
    await prisma.$connect();
    console.log('✅ Database connection successful!');

    // Test query - count students
    const studentCount = await prisma.sm_student_information.count();
    console.log(`✅ Found ${studentCount} students in the database`);

    // Test query - count courses
    const courseCount = await prisma.am_course.count();
    console.log(`✅ Found ${courseCount} courses in the database`);

    // Test query - count modules
    const moduleCount = await prisma.am_module.count();
    console.log(`✅ Found ${moduleCount} modules in the database`);

    console.log('\n🎉 All database connection tests passed!');

  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
