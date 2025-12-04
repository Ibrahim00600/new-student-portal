import { PrismaClient } from '../src/generated/prisma';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  // Hash password for test user
  const hashedPassword = await bcrypt.hash('Test@123', 12);
  console.log('✅ Password hashed successfully');

  // Check if test user exists in sm_student_information
  const existingStudent = await prisma.sm_student_information.findUnique({
    where: { StudentID: '25A-MED-NSC-0239' }
  });

  if (!existingStudent) {
    // Create student information record
    await prisma.sm_student_information.create({
      data: {
        StudentID: '25A-MED-NSC-0239',
        FirstName: 'Test',
        MiddleName: '',
        Surname: 'Student',
        EmailAddress: 'test@cosmopolitan.edu',
        PhoneNumber: '1234567890',
        Gender: 'Male',
        CourseCode: 'CS',
        StudentLevel: '400',
        StudentSemester: '1',
        Status: 'active',
        IsActive: 1,
        YearOfAdmission: '2021',
        ModeOfEntry: 'UTME',
        Nationality: 'Nigerian',
        StateOfOrigin: 'Lagos',
        Address: 'Test Address, Lagos',
        InsertedBy: 'SYSTEM',
        InsertedDate: new Date(),
      }
    });
    console.log('✅ 25A-MED-NSC-0239 student information created');
  } else {
    console.log('ℹ️  25A-MED-NSC-0239 student information already exists');
  }

  // Check if 25A-MED-NSC-0239 login exists
  const existingLogin = await prisma.student_login.findFirst({
    where: { StudentID: '25A-MED-NSC-0239' }
  });

  if (!existingLogin) {
    // Create student login record
    await prisma.student_login.create({
      data: {
        StudentID: '25A-MED-NSC-0239',
        Username: '25A-MED-NSC-0239',
        Password: hashedPassword,
        EmailAddress: 'test@cosmopolitan.edu',
        Status: 1,
      }
    });
    console.log('✅ 25A-MED-NSC-0239 login credentials created');
  } else {
    // Update existing login with new password
    await prisma.student_login.update({
      where: { EntryID: existingLogin.EntryID },
      data: {
        Password: hashedPassword,
        EmailAddress: 'test@cosmopolitan.edu',
        Status: 1,
      }
    });
    console.log('✅ 25A-MED-NSC-0239 login credentials updated');
  }

  // Verify the created/updated records
  const student = await prisma.sm_student_information.findUnique({
    where: { StudentID: '25A-MED-NSC-0239' }
  });

  const login = await prisma.student_login.findFirst({
    where: { StudentID: '25A-MED-NSC-0239' }
  });

  console.log('\n📊 Seed Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`Student ID: ${student?.StudentID}`);
  console.log(`Name: ${student?.FirstName} ${student?.Surname}`);
  console.log(`Email: ${student?.EmailAddress}`);
  console.log(`Course: ${student?.CourseCode}`);
  console.log(`Level: ${student?.StudentLevel}`);
  console.log(`Semester: ${student?.StudentSemester}`);
  console.log(`Login Status: ${login?.Status === 1 ? 'Active' : 'Inactive'}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\n🔐 Login Credentials:');
  console.log('   StudentID: 25A-MED-NSC-0239');
  console.log('   Password: Test@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('✅ Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
