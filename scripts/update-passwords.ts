import { PrismaClient } from '../src/generated/prisma';
import { hashPassword } from '../src/lib/auth/password';

const prisma = new PrismaClient();
const NEW_PASSWORD = 'Test@123';

async function updateAllPasswords() {
  try {
    console.log('Starting password update process...\n');

    // Hash the new password
    console.log('Hashing password...');
    const hashedPassword = await hashPassword(NEW_PASSWORD);
    console.log('✓ Password hashed successfully');
    console.log(`Hash: ${hashedPassword}\n`);

    // Get count of students
    const count = await prisma.student_login.count();
    console.log(`Found ${count} student accounts to update\n`);

    // Update all passwords and activate accounts
    console.log('Updating all student passwords and activating accounts...');
    const result = await prisma.student_login.updateMany({
      data: {
        Password: hashedPassword,
        Status: 1, // Set status to active
      },
    });

    console.log(`✓ Successfully updated ${result.count} passwords and activated accounts\n`);
    console.log('All students can now login with password: Test@123');

  } catch (error) {
    console.error('Error updating passwords:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

updateAllPasswords();
