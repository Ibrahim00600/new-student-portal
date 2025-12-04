export interface DashboardData {
  student: {
    studentId: string;
    name: string;
    email: string;
    phone: string | null;
    course: string;
    courseCode: string;
    level: string;
    semester: string;
    status: 'active' | 'inactive';
    photo: string | null;
  };
  modules: Array<{
    moduleCode: string;
    moduleName: string;
    credits: number;
    status: string;
    lecturer: string | null;
  }>;
}

export interface GPAData {
  currentGPA: number;
  cgpa: number;
  creditsCompleted: number;
  creditsTotal: number;
  creditsRemaining: number;
  semesterGPAs: Array<{
    semester: string;
    gpa: number;
  }>;
}

export interface TimetableEntry {
  id: string;
  moduleCode: string;
  moduleName: string;
  startTime: string;
  endTime: string;
  venue: string;
  day: string;
  status?: 'Upcoming' | 'In Progress' | 'Completed';
}

export interface ModuleStats {
  totalRegistered: number;
  modulesWithResults: number;
  pendingEvaluations: number;
  averageAttendance: number;
}

export interface SemesterProgress {
  startDate: string;
  endDate: string;
  currentDate: string;
  daysRemaining: number;
  percentageComplete: number;
  milestones: Array<{
    name: string;
    date: string;
    isPassed: boolean;
  }>;
}

export interface OutstandingPayment {
  hasOutstanding: boolean;
  amount: number;
  currency: string;
  deadline: string;
  isOverdue: boolean;
}

export interface DashboardStats {
  moduleStats: ModuleStats;
  semesterProgress: SemesterProgress;
  outstandingPayment: OutstandingPayment;
}
