/**
 * IndexedDB Schema for Cosmopolitan Student Portal
 * Defines database structure and object stores
 */

/**
 * Database configuration
 */
export const DB_NAME = 'cosmopolitan-portal-cache';
export const DB_VERSION = 1;

/**
 * Object store names
 */
export const OBJECT_STORES = {
  STUDENT_INFO: 'student_info',
  DASHBOARD_DATA: 'dashboard_data',
  TIMETABLE: 'timetable',
  RESULTS: 'results',
  ATTENDANCE: 'attendance',
  PAYMENT_HISTORY: 'payment_history',
  MODULES: 'modules',
  REQUEST_QUEUE: 'request_queue',
  REGISTRATION: 'registration',
  SUPPORT_TICKETS: 'support_tickets',
  ANNOUNCEMENTS: 'announcements',
} as const;

/**
 * Object store type
 */
export type ObjectStoreName = typeof OBJECT_STORES[keyof typeof OBJECT_STORES];

/**
 * Cache entry interface
 */
export interface CacheEntry<T = any> {
  key: string;
  data: T;
  timestamp: number;
  expiresAt?: number;
  version?: number;
}

/**
 * Cache metadata
 */
export interface CacheMetadata {
  storeName: string;
  key: string;
  size: number;
  timestamp: number;
  expiresAt?: number;
}

/**
 * Student info cache structure
 */
export interface StudentInfoCache {
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  studentNumber: string;
  programme?: string;
  level?: string;
  avatarUrl?: string;
}

/**
 * Dashboard data cache structure
 */
export interface DashboardDataCache {
  announcements: any[];
  quickStats: {
    attendance: number;
    modules: number;
    payments: number;
    results: number;
  };
  upcomingEvents: any[];
  recentActivity: any[];
}

/**
 * Timetable cache structure
 */
export interface TimetableCache {
  day: string;
  date: string;
  sessions: Array<{
    moduleCode: string;
    moduleName: string;
    startTime: string;
    endTime: string;
    venue: string;
    lecturer: string;
  }>;
}

/**
 * Results cache structure
 */
export interface ResultsCache {
  moduleCode: string;
  moduleName: string;
  assessments: Array<{
    name: string;
    score: number;
    maxScore: number;
    weight: number;
    date: string;
  }>;
  averageScore: number;
  finalGrade?: string;
}

/**
 * Attendance cache structure
 */
export interface AttendanceCache {
  moduleCode: string;
  moduleName: string;
  totalSessions: number;
  attendedSessions: number;
  percentage: number;
  recentSessions: Array<{
    date: string;
    status: string;
    topic?: string;
  }>;
}

/**
 * Payment history cache structure
 */
export interface PaymentHistoryCache {
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  payments: Array<{
    id: string;
    date: string;
    amount: number;
    method: string;
    reference: string;
    status: string;
  }>;
}

/**
 * Module cache structure
 */
export interface ModuleCache {
  moduleCode: string;
  moduleName: string;
  credits: number;
  lecturer: string;
  description?: string;
  semester: string;
  status: string;
}

/**
 * Registration cache structure
 */
export interface RegistrationCache {
  semester: string;
  year: number;
  status: string;
  modules: Array<{
    moduleCode: string;
    moduleName: string;
    credits: number;
  }>;
  totalCredits: number;
  registrationDate?: string;
}

/**
 * Support ticket cache structure
 */
export interface SupportTicketCache {
  id: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  responses?: Array<{
    id: string;
    message: string;
    from: string;
    timestamp: string;
  }>;
}

/**
 * Announcement cache structure
 */
export interface AnnouncementCache {
  id: string;
  title: string;
  content: string;
  priority: string;
  publishedAt: string;
  expiresAt?: string;
  author: string;
  category?: string;
}

/**
 * Default TTL (Time To Live) in milliseconds
 * 4 minutes = 240000 ms
 */
export const DEFAULT_TTL = 4 * 60 * 1000; // 4 minutes

/**
 * TTL configurations for different stores (in milliseconds)
 */
export const STORE_TTL_CONFIG: Record<ObjectStoreName, number> = {
  [OBJECT_STORES.STUDENT_INFO]: 10 * 60 * 1000, // 10 minutes - rarely changes
  [OBJECT_STORES.DASHBOARD_DATA]: DEFAULT_TTL, // 4 minutes - frequently updated
  [OBJECT_STORES.TIMETABLE]: 24 * 60 * 60 * 1000, // 24 hours - stable
  [OBJECT_STORES.RESULTS]: 5 * 60 * 1000, // 5 minutes - important to be fresh
  [OBJECT_STORES.ATTENDANCE]: DEFAULT_TTL, // 4 minutes - updated regularly
  [OBJECT_STORES.PAYMENT_HISTORY]: 5 * 60 * 1000, // 5 minutes - important data
  [OBJECT_STORES.MODULES]: 30 * 60 * 1000, // 30 minutes - rarely changes
  [OBJECT_STORES.REQUEST_QUEUE]: Infinity, // Never expires until processed
  [OBJECT_STORES.REGISTRATION]: 10 * 60 * 1000, // 10 minutes
  [OBJECT_STORES.SUPPORT_TICKETS]: DEFAULT_TTL, // 4 minutes
  [OBJECT_STORES.ANNOUNCEMENTS]: 15 * 60 * 1000, // 15 minutes
};

/**
 * Database upgrade handler
 */
export function upgradeDatabase(db: IDBDatabase, oldVersion: number, newVersion: number | null): void {
  console.log(`Upgrading database from version ${oldVersion} to ${newVersion}`);

  // Version 1: Initial setup
  if (oldVersion < 1) {
    // Create all object stores
    Object.values(OBJECT_STORES).forEach((storeName) => {
      if (!db.objectStoreNames.contains(storeName)) {
        const store = db.createObjectStore(storeName, { keyPath: 'key' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
        store.createIndex('expiresAt', 'expiresAt', { unique: false });
        console.log(`Created object store: ${storeName}`);
      }
    });
  }

  // Future versions can be added here
  // if (oldVersion < 2) { ... }
}

/**
 * Get TTL for a specific store
 */
export function getStoreTTL(storeName: ObjectStoreName): number {
  return STORE_TTL_CONFIG[storeName] || DEFAULT_TTL;
}

/**
 * Check if cache entry is expired
 */
export function isExpired(timestamp: number, ttl: number): boolean {
  if (ttl === Infinity) return false;
  return Date.now() - timestamp > ttl;
}

/**
 * Calculate expiration time
 */
export function calculateExpiresAt(ttl: number): number | undefined {
  if (ttl === Infinity) return undefined;
  return Date.now() + ttl;
}
