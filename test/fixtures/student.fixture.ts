/**
 * Student Test Fixtures
 *
 * Mock student data for testing purposes
 */

export const testStudent = {
  StudentID: '25A-MED-NSC-0239',
  FirstName: 'John',
  MiddleName: 'Doe',
  Surname: 'Smith',
  Email: 'john.smith@student.example.com',
  PhoneNumber: '+2348012345678',
  CourseCode: 'MED-NSC',
  StudentLevel: '200',
  StudentSemester: 'A-2024/2025',
  Address: '123 University Avenue, Lagos',
  DateOfBirth: new Date('2005-01-15'),
  Gender: 'Male',
  State: 'Lagos',
  LGA: 'Ikeja',
  Country: 'Nigeria',
  Nationality: 'Nigerian',
  Password: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LhAkCOYz6TtxMQJqhN', // hashed "Test@123"
};

export const testStudent2 = {
  StudentID: '25A-ENG-CSC-0101',
  FirstName: 'Jane',
  MiddleName: 'Mary',
  Surname: 'Doe',
  Email: 'jane.doe@student.example.com',
  PhoneNumber: '+2348098765432',
  CourseCode: 'ENG-CSC',
  StudentLevel: '300',
  StudentSemester: 'A-2024/2025',
  Address: '456 Campus Road, Abuja',
  DateOfBirth: new Date('2004-06-20'),
  Gender: 'Female',
  State: 'FCT',
  LGA: 'Abuja Municipal',
  Country: 'Nigeria',
  Nationality: 'Nigerian',
  Password: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LhAkCOYz6TtxMQJqhN',
};

export const testStudentCredentials = {
  studentId: '25A-MED-NSC-0239',
  password: 'Test@123',
};

export const testStudentProfile = {
  studentId: testStudent.StudentID,
  name: `${testStudent.FirstName} ${testStudent.Surname}`,
  email: testStudent.Email,
  phoneNumber: testStudent.PhoneNumber,
  level: testStudent.StudentLevel,
  semester: testStudent.StudentSemester,
  courseCode: testStudent.CourseCode,
};

export const testJWTPayload = {
  studentId: testStudent.StudentID,
  email: testStudent.Email,
  name: `${testStudent.FirstName} ${testStudent.Surname}`,
};
