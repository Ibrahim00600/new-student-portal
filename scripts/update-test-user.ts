import { PrismaClient } from '../src/generated/prisma';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Starting test user update...\n');

  const oldStudentID = 'TEST001';
  const newStudentID = '25A-MED-NSC-0239';
  const newPassword = 'Test@123';

  // Hash the new password
  const hashedPassword = await bcrypt.hash(newPassword, 12);
  console.log('✅ Password hashed successfully');
  console.log('   Hash:', hashedPassword);

  // Step 1: Check if old user exists
  console.log('\n📋 Step 1: Checking for existing user...');
  const existingStudent = await prisma.sm_student_information.findUnique({
    where: { StudentID: oldStudentID }
  });

  if (!existingStudent) {
    console.log('❌ TEST001 user not found in database!');
    process.exit(1);
  }

  console.log('✅ Found TEST001 user:');
  console.log(`   Name: ${existingStudent.FirstName} ${existingStudent.Surname}`);
  console.log(`   Email: ${existingStudent.EmailAddress}`);

  // Step 2: Check if new StudentID already exists
  console.log('\n📋 Step 2: Checking if new StudentID already exists...');
  const newStudentExists = await prisma.sm_student_information.findUnique({
    where: { StudentID: newStudentID }
  });

  if (newStudentExists) {
    console.log('⚠️  WARNING: Student with ID', newStudentID, 'already exists!');
    console.log('   This script will update that record.');
  }

  // Step 3: Update sm_student_information table
  console.log('\n📋 Step 3: Updating sm_student_information table...');

  if (newStudentExists) {
    // Update existing record
    await prisma.sm_student_information.update({
      where: { StudentID: newStudentID },
      data: {
        FirstName: existingStudent.FirstName,
        MiddleName: existingStudent.MiddleName,
        Surname: existingStudent.Surname,
        EmailAddress: existingStudent.EmailAddress,
        PhoneNumber: existingStudent.PhoneNumber,
        Gender: existingStudent.Gender,
        CourseCode: existingStudent.CourseCode,
        StudentLevel: existingStudent.StudentLevel,
        StudentSemester: existingStudent.StudentSemester,
        Status: existingStudent.Status,
        IsActive: existingStudent.IsActive,
        YearOfAdmission: existingStudent.YearOfAdmission,
        ModeOfEntry: existingStudent.ModeOfEntry,
        Nationality: existingStudent.Nationality,
        StateOfOrigin: existingStudent.StateOfOrigin,
        Address: existingStudent.Address,
        InsertedBy: 'SYSTEM_UPDATE',
        InsertedDate: new Date(),
      }
    });
    console.log(`✅ Updated student information for ${newStudentID}`);
  } else {
    // Create new record and delete old one
    await prisma.sm_student_information.create({
      data: {
        StudentID: newStudentID,
        FirstName: existingStudent.FirstName,
        MiddleName: existingStudent.MiddleName,
        Surname: existingStudent.Surname,
        EmailAddress: existingStudent.EmailAddress,
        PhoneNumber: existingStudent.PhoneNumber,
        Gender: existingStudent.Gender,
        CourseCode: existingStudent.CourseCode,
        StudentLevel: existingStudent.StudentLevel,
        StudentSemester: existingStudent.StudentSemester,
        Status: existingStudent.Status,
        IsActive: existingStudent.IsActive,
        YearOfAdmission: existingStudent.YearOfAdmission,
        ModeOfEntry: existingStudent.ModeOfEntry,
        Nationality: existingStudent.Nationality,
        StateOfOrigin: existingStudent.StateOfOrigin,
        Address: existingStudent.Address,
        InsertedBy: 'SYSTEM_UPDATE',
        InsertedDate: new Date(),
      }
    });
    console.log(`✅ Created new student information for ${newStudentID}`);
  }

  // Step 4: Update student_login table
  console.log('\n📋 Step 4: Updating student_login table...');
  const existingLogin = await prisma.student_login.findFirst({
    where: { StudentID: oldStudentID }
  });

  const newStudentLogin = await prisma.student_login.findFirst({
    where: { StudentID: newStudentID }
  });

  if (newStudentLogin) {
    // Update existing login
    await prisma.student_login.update({
      where: { EntryID: newStudentLogin.EntryID },
      data: {
        StudentID: newStudentID,
        Username: newStudentID,
        Password: hashedPassword,
        EmailAddress: existingStudent.EmailAddress,
        Status: 1,
      }
    });
    console.log(`✅ Updated login credentials for ${newStudentID}`);
  } else if (existingLogin) {
    // Update old login record
    await prisma.student_login.update({
      where: { EntryID: existingLogin.EntryID },
      data: {
        StudentID: newStudentID,
        Username: newStudentID,
        Password: hashedPassword,
        EmailAddress: existingStudent.EmailAddress,
        Status: 1,
      }
    });
    console.log(`✅ Updated login credentials (migrated from ${oldStudentID})`);
  } else {
    // Create new login
    await prisma.student_login.create({
      data: {
        StudentID: newStudentID,
        Username: newStudentID,
        Password: hashedPassword,
        EmailAddress: existingStudent.EmailAddress,
        Status: 1,
      }
    });
    console.log(`✅ Created new login credentials for ${newStudentID}`);
  }

  // Step 5: Delete old TEST001 record if new one was created
  if (!newStudentExists) {
    console.log('\n📋 Step 5: Cleaning up old TEST001 record...');
    await prisma.sm_student_information.delete({
      where: { StudentID: oldStudentID }
    });
    console.log(`✅ Deleted old student information for ${oldStudentID}`);
  }

  // Step 6: Verify the update
  console.log('\n📋 Step 6: Verifying updates...');
  const updatedStudent = await prisma.sm_student_information.findUnique({
    where: { StudentID: newStudentID }
  });

  const updatedLogin = await prisma.student_login.findFirst({
    where: { StudentID: newStudentID }
  });

  console.log('\n📊 Update Summary:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`Student ID: ${updatedStudent?.StudentID}`);
  console.log(`Name: ${updatedStudent?.FirstName} ${updatedStudent?.Surname}`);
  console.log(`Email: ${updatedStudent?.EmailAddress}`);
  console.log(`Course: ${updatedStudent?.CourseCode}`);
  console.log(`Level: ${updatedStudent?.StudentLevel}`);
  console.log(`Semester: ${updatedStudent?.StudentSemester}`);
  console.log(`Login Status: ${updatedLogin?.Status === 1 ? 'Active' : 'Inactive'}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\n🔐 New Login Credentials:');
  console.log(`   StudentID: ${newStudentID}`);
  console.log(`   Password: ${newPassword}`);
  console.log(`   Email: ${updatedStudent?.EmailAddress}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('✅ Test user update completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Update error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
