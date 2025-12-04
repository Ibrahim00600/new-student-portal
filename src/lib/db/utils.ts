import prisma from '@/lib/prisma';

/**
 * Database utility functions for common operations
 */

/**
 * Check if a student exists by StudentID
 */
export async function studentExists(studentId: string): Promise<boolean> {
  try {
    const student = await prisma.sm_student_information.findUnique({
      where: { StudentID: studentId },
      select: { StudentID: true },
    });
    return !!student;
  } catch (error) {
    console.error('Error checking student existence:', error);
    return false;
  }
}

/**
 * Get student information with safe error handling
 */
export async function getStudentInfo(studentId: string) {
  try {
    return await prisma.sm_student_information.findUnique({
      where: { StudentID: studentId },
    });
  } catch (error) {
    console.error('Error fetching student info:', error);
    throw new Error('Failed to fetch student information');
  }
}

/**
 * Get student login credentials
 */
export async function getStudentLogin(studentId: string) {
  try {
    return await prisma.student_login.findFirst({
      where: { StudentID: studentId },
    });
  } catch (error) {
    console.error('Error fetching student login:', error);
    throw new Error('Failed to fetch login credentials');
  }
}

/**
 * Get course information by course code
 */
export async function getCourseInfo(courseCode: string) {
  try {
    return await prisma.am_course.findFirst({
      where: { CourseCode: courseCode },
    });
  } catch (error) {
    console.error('Error fetching course info:', error);
    throw new Error('Failed to fetch course information');
  }
}

/**
 * Get module information by module code
 */
export async function getModuleInfo(moduleCode: string) {
  try {
    return await prisma.am_module.findFirst({
      where: { ModuleCode: moduleCode },
    });
  } catch (error) {
    console.error('Error fetching module info:', error);
    throw new Error('Failed to fetch module information');
  }
}

/**
 * Get student's registered modules for a semester
 */
export async function getStudentModules(studentId: string, semesterCode?: string) {
  try {
    const where: any = { StudentID: studentId };
    if (semesterCode) {
      where.SemesterCode = semesterCode;
    }

    return await prisma.sm_student_registered_module.findMany({
      where,
      orderBy: { InsertedDate: 'desc' },
    });
  } catch (error) {
    console.error('Error fetching student modules:', error);
    throw new Error('Failed to fetch registered modules');
  }
}

/**
 * Health check for database connection
 */
export async function checkDatabaseHealth(): Promise<{
  connected: boolean;
  latency?: number;
  error?: string;
}> {
  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    const latency = Date.now() - start;
    return { connected: true, latency };
  } catch (error) {
    console.error('Database health check failed:', error);
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Execute a transaction with retry logic
 */
export async function executeTransaction<T>(
  operation: (tx: typeof prisma) => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await prisma.$transaction(async (tx: any) => {
        return await operation(tx);
      });
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Transaction failed');
      console.error(`Transaction attempt ${attempt} failed:`, error);

      if (attempt < maxRetries) {
        // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 100));
      }
    }
  }

  throw lastError || new Error('Transaction failed after all retries');
}

/**
 * Pagination helper
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export function getPaginationParams(params?: PaginationParams) {
  const page = Math.max(1, params?.page || 1);
  const limit = Math.min(100, Math.max(1, params?.limit || 10));
  const skip = (page - 1) * limit;

  return {
    skip,
    take: limit,
    page,
    limit,
  };
}

/**
 * Calculate total pages for pagination
 */
export function calculateTotalPages(totalRecords: number, limit: number): number {
  return Math.ceil(totalRecords / limit);
}
