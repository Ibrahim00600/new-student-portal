/**
 * Registration Utility Functions
 *
 * Helper functions for registration module operations
 */

import {
  Module,
  TimetableConflict,
  ModuleTimetable,
  CreditLoadStatus,
  RegistrationPeriod,
  RegistrationPeriodStatus,
} from '@/types/registration';

/**
 * Calculate total credits from an array of modules
 */
export function calculateTotalCredits(modules: Module[]): number {
  return modules.reduce((total, module) => total + module.credits, 0);
}

/**
 * Check if credit load is valid
 */
export function checkCreditLoadValid(
  credits: number,
  min: number,
  max: number
): boolean {
  return credits >= min && credits <= max;
}

/**
 * Get credit load status with color coding
 */
export function getCreditLoadStatus(
  current: number,
  minimum: number,
  maximum: number
): CreditLoadStatus {
  if (current < minimum) {
    return {
      current,
      minimum,
      maximum,
      isValid: false,
      status: 'Below Minimum',
      message: `Below minimum credit load (${current}/${minimum})`,
    };
  }

  if (current > maximum) {
    return {
      current,
      minimum,
      maximum,
      isValid: false,
      status: 'Above Maximum',
      message: `Exceeds maximum credit load (${current}/${maximum})`,
    };
  }

  return {
    current,
    minimum,
    maximum,
    isValid: true,
    status: 'Valid',
    message: `Valid credit load (${current}/${maximum})`,
  };
}

/**
 * Get color class for credit load status
 */
export function getCreditLoadColor(status: CreditLoadStatus['status']): string {
  switch (status) {
    case 'Below Minimum':
      return 'text-red-600 dark:text-red-500';
    case 'Above Maximum':
      return 'text-red-600 dark:text-red-500';
    case 'Valid':
      return 'text-green-600 dark:text-green-500';
    default:
      return 'text-gray-600 dark:text-gray-400';
  }
}

/**
 * Detect timetable conflicts between modules
 */
export function detectConflicts(
  selectedModules: Module[],
  timetable: ModuleTimetable[]
): TimetableConflict[] {
  const conflicts: TimetableConflict[] = [];
  const selectedCodes = selectedModules.map((m) => m.code);

  // Get timetable slots for selected modules
  const selectedSlots = timetable.filter((slot) =>
    selectedCodes.includes(slot.moduleCode)
  );

  // Check for overlapping time slots
  for (let i = 0; i < selectedSlots.length; i++) {
    for (let j = i + 1; j < selectedSlots.length; j++) {
      const slot1 = selectedSlots[i];
      const slot2 = selectedSlots[j];

      // Check if same day
      if (slot1.day === slot2.day) {
        // Check if times overlap
        if (doTimesOverlap(slot1.startTime, slot1.endTime, slot2.startTime, slot2.endTime)) {
          conflicts.push({
            module1: slot1.moduleCode,
            module2: slot2.moduleCode,
            day: slot1.day,
            timeSlot: `${slot1.startTime} - ${slot1.endTime}`,
            details: `${slot1.moduleName} and ${slot2.moduleName} both scheduled on ${slot1.day} at ${slot1.startTime}`,
          });
        }
      }
    }
  }

  return conflicts;
}

/**
 * Check if two time ranges overlap
 */
function doTimesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);

  return s1 < e2 && s2 < e1;
}

/**
 * Convert time string (HH:MM) to minutes since midnight
 */
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Format date to readable string
 */
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format date and time
 */
export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Calculate days remaining until date
 */
export function daysUntil(targetDate: string | Date): number {
  const target = typeof targetDate === 'string' ? new Date(targetDate) : targetDate;
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Get registration period status
 */
export function getRegistrationPeriodStatus(
  startDate: string,
  endDate: string
): RegistrationPeriodStatus {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (now < start) return 'Not Started';
  if (now > end) return 'Closed';
  return 'Open';
}

/**
 * Format registration period with status
 */
export function formatRegistrationPeriod(
  name: string,
  startDate: string,
  endDate: string
): RegistrationPeriod {
  const status = getRegistrationPeriodStatus(startDate, endDate);
  const daysRemaining = status === 'Open' ? daysUntil(endDate) : 0;

  return {
    name,
    startDate,
    endDate,
    status,
    daysRemaining,
  };
}

/**
 * Generate QR code data string
 */
export function generateQRCodeData(
  studentId: string,
  semester: string,
  totalCredits: number
): string {
  return JSON.stringify({
    studentId,
    semester,
    totalCredits,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Format registration summary for printing
 */
export function formatRegistrationSummary(data: {
  studentId: string;
  studentName: string;
  course: string;
  level: string;
  semester: string;
  modules: Array<{ code: string; name: string; credits: number; type: string }>;
  totalCredits: number;
  registrationDate: string;
}): string {
  const lines = [
    '='.repeat(60),
    'COSMOPOLITAN EDUCATION',
    'STUDENT REGISTRATION SUMMARY',
    '='.repeat(60),
    '',
    `Student ID: ${data.studentId}`,
    `Name: ${data.studentName}`,
    `Course: ${data.course}`,
    `Level: ${data.level}`,
    `Semester: ${data.semester}`,
    `Registration Date: ${formatDate(data.registrationDate)}`,
    '',
    '-'.repeat(60),
    'REGISTERED MODULES',
    '-'.repeat(60),
    '',
  ];

  data.modules.forEach((module, index) => {
    lines.push(
      `${index + 1}. ${module.code} - ${module.name}`,
      `   Credits: ${module.credits} | Type: ${module.type}`,
      ''
    );
  });

  lines.push(
    '-'.repeat(60),
    `Total Credit Load: ${data.totalCredits}`,
    '='.repeat(60)
  );

  return lines.join('\n');
}

/**
 * Search and filter modules
 */
export function filterModules(
  modules: Module[],
  searchQuery: string,
  type?: 'Core' | 'Elective' | 'All'
): Module[] {
  let filtered = modules;

  // Filter by type
  if (type && type !== 'All') {
    filtered = filtered.filter((module) => module.type === type);
  }

  // Filter by search query
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (module) =>
        module.code.toLowerCase().includes(query) ||
        module.name.toLowerCase().includes(query) ||
        module.lecturer.toLowerCase().includes(query)
    );
  }

  return filtered;
}

/**
 * Sort modules by code
 */
export function sortModulesByCode(modules: Module[]): Module[] {
  return [...modules].sort((a, b) => a.code.localeCompare(b.code));
}

/**
 * Sort modules by name
 */
export function sortModulesByName(modules: Module[]): Module[] {
  return [...modules].sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Group modules by type
 */
export function groupModulesByType(modules: Module[]): {
  core: Module[];
  elective: Module[];
} {
  return {
    core: modules.filter((m) => m.type === 'Core'),
    elective: modules.filter((m) => m.type === 'Elective'),
  };
}

/**
 * Check if module is already selected
 */
export function isModuleSelected(moduleCode: string, selectedModules: Module[]): boolean {
  return selectedModules.some((m) => m.code === moduleCode);
}

/**
 * Get file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Validate file type
 */
export function isValidFileType(file: File, allowedTypes: string[]): boolean {
  return allowedTypes.includes(file.type);
}

/**
 * Create a download link for a file
 */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Get status badge color
 */
export function getStatusColor(status: string): string {
  const statusLower = status.toLowerCase();

  if (statusLower.includes('approved') || statusLower.includes('completed') || statusLower.includes('resolved')) {
    return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
  }

  if (statusLower.includes('pending') || statusLower.includes('applied') || statusLower.includes('under review')) {
    return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
  }

  if (statusLower.includes('rejected') || statusLower.includes('failed')) {
    return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
  }

  return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
}

/**
 * Debounce function for search
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
