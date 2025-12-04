/**
 * Registration Business Logic Utilities
 *
 * Core business logic for registration operations including:
 * - Timetable conflict detection
 * - Credit load validation
 * - Module compatibility checks
 */

import type {
  TimetableEntry,
  TimetableConflict,
  RegistrationSettings,
  CreditLoadValidation,
} from '@/types/api/registration';

// ==================== Timetable Conflict Detection ====================

/**
 * Convert numeric time (0-23) to readable format (e.g., "08:00", "14:30")
 */
export function formatTime(time: number): string {
  const hours = Math.floor(time);
  const minutes = (time % 1) * 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

/**
 * Check if two time ranges overlap
 * @param start1 Start time of first range (e.g., 8.0 for 8:00)
 * @param end1 End time of first range (e.g., 10.0 for 10:00)
 * @param start2 Start time of second range
 * @param end2 End time of second range
 * @returns true if time ranges overlap
 */
export function timeRangesOverlap(
  start1: number,
  end1: number,
  start2: number,
  end2: number
): boolean {
  // Two ranges overlap if:
  // - start1 is before end2 AND
  // - end1 is after start2
  return start1 < end2 && end1 > start2;
}

/**
 * Detect conflicts between timetable entries
 * @param entries Array of timetable entries to check
 * @returns Array of detected conflicts
 */
export function detectTimetableConflicts(
  entries: TimetableEntry[]
): TimetableConflict[] {
  const conflicts: TimetableConflict[] = [];

  // Compare each entry with every other entry
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const entry1 = entries[i];
      const entry2 = entries[j];

      // Skip if different days
      if (entry1.day !== entry2.day) {
        continue;
      }

      // Check if times overlap
      if (
        timeRangesOverlap(
          entry1.startTime,
          entry1.endTime,
          entry2.startTime,
          entry2.endTime
        )
      ) {
        conflicts.push({
          module1: entry1.moduleCode,
          module2: entry2.moduleCode,
          day: entry1.day,
          startTime: formatTime(Math.max(entry1.startTime, entry2.startTime)),
          endTime: formatTime(Math.min(entry1.endTime, entry2.endTime)),
          venue1: entry1.venue,
          venue2: entry2.venue,
        });
      }
    }
  }

  return conflicts;
}

/**
 * Check if a specific module conflicts with a list of selected modules
 * @param newModuleTimetable Timetable entries for the module to add
 * @param selectedModulesTimetables Timetable entries for already selected modules
 * @returns Conflict detection result
 */
export function checkModuleConflict(
  newModuleTimetable: TimetableEntry[],
  selectedModulesTimetables: TimetableEntry[]
): {
  hasConflict: boolean;
  conflicts: TimetableConflict[];
} {
  const allEntries = [...newModuleTimetable, ...selectedModulesTimetables];
  const conflicts = detectTimetableConflicts(allEntries);

  return {
    hasConflict: conflicts.length > 0,
    conflicts,
  };
}

/**
 * Group timetable entries by day for easier visualization
 */
export function groupTimetableByDay(
  entries: TimetableEntry[]
): Record<string, TimetableEntry[]> {
  const grouped: Record<string, TimetableEntry[]> = {};

  const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  for (const entry of entries) {
    if (!grouped[entry.day]) {
      grouped[entry.day] = [];
    }
    grouped[entry.day].push(entry);
  }

  // Sort entries within each day by start time
  for (const day in grouped) {
    grouped[day].sort((a, b) => a.startTime - b.startTime);
  }

  return grouped;
}

// ==================== Credit Load Validation ====================

/**
 * Validate credit load against registration settings
 * @param freshCredits Credits from fresh modules
 * @param carryOverCredits Credits from carry-over modules
 * @param settings Registration settings with min/max limits
 * @returns Validation result with errors and warnings
 */
export function validateCreditLoad(
  freshCredits: number,
  carryOverCredits: number,
  settings: RegistrationSettings
): CreditLoadValidation {
  const totalCredits = freshCredits + carryOverCredits;
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check minimum credits for fresh modules
  if (freshCredits < settings.minCredits && carryOverCredits === 0) {
    errors.push(
      `Fresh module credits (${freshCredits}) is below the minimum required (${settings.minCredits})`
    );
  }

  // Check maximum credits for fresh modules only
  if (freshCredits > settings.maxCredits && carryOverCredits === 0) {
    errors.push(
      `Fresh module credits (${freshCredits}) exceeds the maximum allowed (${settings.maxCredits})`
    );
  }

  // Check total credits including carry-overs
  if (totalCredits > settings.spilloverMaxCredits) {
    errors.push(
      `Total credits (${totalCredits}) exceeds the maximum allowed including carry-overs (${settings.spilloverMaxCredits})`
    );
  }

  // Warning if close to minimum
  if (freshCredits >= settings.minCredits && freshCredits < settings.minCredits + 3) {
    warnings.push(
      `You are registering close to the minimum credit requirement. Consider adding more modules.`
    );
  }

  // Warning if high credit load
  if (totalCredits > settings.maxCredits) {
    warnings.push(
      `You have a high credit load (${totalCredits} credits). Ensure you can manage the workload.`
    );
  }

  return {
    valid: errors.length === 0,
    totalCredits,
    freshCredits,
    carryOverCredits,
    minRequired: settings.minCredits,
    maxAllowed: settings.maxCredits,
    errors,
    warnings,
  };
}

/**
 * Simple credit validation (just totals)
 */
export function validateCredits(
  totalCredits: number,
  minCredits: number,
  maxCredits: number
): {
  valid: boolean;
  message?: string;
} {
  if (totalCredits < minCredits) {
    return {
      valid: false,
      message: `Total credits (${totalCredits}) is below minimum required (${minCredits})`,
    };
  }

  if (totalCredits > maxCredits) {
    return {
      valid: false,
      message: `Total credits (${totalCredits}) exceeds maximum allowed (${maxCredits})`,
    };
  }

  return { valid: true };
}

// ==================== Module Validation ====================

/**
 * Check for duplicate modules in selection
 */
export function checkDuplicateModules(moduleCodes: string[]): {
  hasDuplicates: boolean;
  duplicates: string[];
} {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const code of moduleCodes) {
    if (seen.has(code)) {
      duplicates.add(code);
    } else {
      seen.add(code);
    }
  }

  return {
    hasDuplicates: duplicates.size > 0,
    duplicates: Array.from(duplicates),
  };
}

/**
 * Check if modules list is valid
 */
export function validateModuleSelection(
  freshModules: string[],
  carryOverModules: string[]
): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Check if at least one module is selected
  if (freshModules.length === 0 && carryOverModules.length === 0) {
    errors.push('At least one module must be selected');
  }

  // Check for duplicates within fresh modules
  const freshDuplicates = checkDuplicateModules(freshModules);
  if (freshDuplicates.hasDuplicates) {
    errors.push(
      `Duplicate fresh modules detected: ${freshDuplicates.duplicates.join(', ')}`
    );
  }

  // Check for duplicates within carry-over modules
  const carryOverDuplicates = checkDuplicateModules(carryOverModules);
  if (carryOverDuplicates.hasDuplicates) {
    errors.push(
      `Duplicate carry-over modules detected: ${carryOverDuplicates.duplicates.join(', ')}`
    );
  }

  // Check for overlap between fresh and carry-over
  const freshSet = new Set(freshModules);
  const overlap = carryOverModules.filter((code) => freshSet.has(code));
  if (overlap.length > 0) {
    errors.push(
      `Modules cannot be both fresh and carry-over: ${overlap.join(', ')}`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// ==================== Registration Period Validation ====================

/**
 * Check if current date is within registration period
 */
export function isWithinRegistrationPeriod(
  startDate: Date,
  endDate: Date
): {
  isActive: boolean;
  daysRemaining: number;
  message: string;
} {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (now < start) {
    const daysUntilStart = Math.ceil((start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return {
      isActive: false,
      daysRemaining: 0,
      message: `Registration has not started yet. It will begin in ${daysUntilStart} day(s).`,
    };
  }

  if (now > end) {
    return {
      isActive: false,
      daysRemaining: 0,
      message: 'Registration period has ended.',
    };
  }

  const daysRemaining = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  return {
    isActive: true,
    daysRemaining,
    message: `Registration is active. ${daysRemaining} day(s) remaining.`,
  };
}

/**
 * Check if add/drop period is active
 */
export function isWithinAddDropPeriod(
  startDate: Date,
  endDate: Date
): {
  isActive: boolean;
  message: string;
} {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (now < start) {
    return {
      isActive: false,
      message: 'Add/Drop period has not started yet.',
    };
  }

  if (now > end) {
    return {
      isActive: false,
      message: 'Add/Drop period has ended.',
    };
  }

  return {
    isActive: true,
    message: 'Add/Drop period is active.',
  };
}

// ==================== QR Code Data Generation ====================

/**
 * Generate QR code data for registration summary
 * Encodes student ID and semester for verification
 */
export function generateRegistrationQRData(
  studentId: string,
  semester: string,
  registrationDate: Date
): string {
  const data = {
    studentId,
    semester,
    registrationDate: registrationDate.toISOString(),
    type: 'MODULE_REGISTRATION',
  };

  return JSON.stringify(data);
}

/**
 * Generate registration verification code
 * Creates a unique code for each registration
 */
export function generateRegistrationCode(
  studentId: string,
  semester: string
): string {
  const hash = Buffer.from(`${studentId}-${semester}-${Date.now()}`)
    .toString('base64')
    .substring(0, 12)
    .toUpperCase();

  return `REG-${hash}`;
}

// ==================== Utility Functions ====================

/**
 * Calculate days between two dates
 */
export function calculateDaysBetween(date1: Date, date2: Date): number {
  const diffTime = Math.abs(date2.getTime() - date1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Format date to readable string
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Calculate average rating from evaluation scores
 */
export function calculateAverageRating(ratings: number[]): number {
  if (ratings.length === 0) return 0;
  const sum = ratings.reduce((acc, rating) => acc + rating, 0);
  return Math.round((sum / ratings.length) * 10) / 10; // Round to 1 decimal place
}

/**
 * Check if student is eligible for registration
 * Basic eligibility checks
 */
export function checkRegistrationEligibility(params: {
  isFinanciallyCleared: boolean;
  hasActiveDeferment: boolean;
  isWithinRegistrationPeriod: boolean;
}): {
  eligible: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];

  if (!params.isFinanciallyCleared) {
    reasons.push('Financial clearance required. Please clear outstanding fees.');
  }

  if (params.hasActiveDeferment) {
    reasons.push('You have an active deferment application. Cannot register while deferred.');
  }

  if (!params.isWithinRegistrationPeriod) {
    reasons.push('Registration period is not active.');
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}
