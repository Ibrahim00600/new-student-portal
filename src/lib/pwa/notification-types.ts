/**
 * Notification Types for Cosmopolitan Student Portal
 * Defines all notification categories and their configurations
 */

export enum NotificationType {
  NEW_RESULTS = 'NEW_RESULTS',
  PAYMENT_DUE = 'PAYMENT_DUE',
  REGISTRATION_OPEN = 'REGISTRATION_OPEN',
  ATTENDANCE_MARKED = 'ATTENDANCE_MARKED',
  TICKET_RESPONSE = 'TICKET_RESPONSE',
  EXAM_TIMETABLE = 'EXAM_TIMETABLE',
  SYSTEM_ANNOUNCEMENT = 'SYSTEM_ANNOUNCEMENT',
  MODULE_UPDATE = 'MODULE_UPDATE',
}

export interface NotificationPayload {
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
  icon?: string;
  badge?: string;
  tag?: string;
  requireInteraction?: boolean;
  actions?: NotificationAction[];
}

export interface NotificationAction {
  action: string;
  title: string;
  icon?: string;
}

export interface PushSubscriptionData {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface StoredSubscription extends PushSubscriptionData {
  studentId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Default notification configurations for each type
 */
export const NOTIFICATION_CONFIGS: Record<NotificationType, Partial<NotificationPayload>> = {
  [NotificationType.NEW_RESULTS]: {
    icon: '/icons/results-icon.png',
    badge: '/icons/badge-96x96.png',
    requireInteraction: true,
    actions: [
      { action: 'view', title: 'View Results' },
      { action: 'close', title: 'Close' },
    ],
  },
  [NotificationType.PAYMENT_DUE]: {
    icon: '/icons/payment-icon.png',
    badge: '/icons/badge-96x96.png',
    requireInteraction: true,
    actions: [
      { action: 'pay', title: 'Pay Now' },
      { action: 'remind', title: 'Remind Later' },
    ],
  },
  [NotificationType.REGISTRATION_OPEN]: {
    icon: '/icons/registration-icon.png',
    badge: '/icons/badge-96x96.png',
    requireInteraction: true,
    actions: [
      { action: 'register', title: 'Register Now' },
      { action: 'close', title: 'Close' },
    ],
  },
  [NotificationType.ATTENDANCE_MARKED]: {
    icon: '/icons/attendance-icon.png',
    badge: '/icons/badge-96x96.png',
    requireInteraction: false,
    actions: [
      { action: 'view', title: 'View Attendance' },
      { action: 'close', title: 'Close' },
    ],
  },
  [NotificationType.TICKET_RESPONSE]: {
    icon: '/icons/ticket-icon.png',
    badge: '/icons/badge-96x96.png',
    requireInteraction: true,
    actions: [
      { action: 'view', title: 'View Response' },
      { action: 'close', title: 'Close' },
    ],
  },
  [NotificationType.EXAM_TIMETABLE]: {
    icon: '/icons/exam-icon.png',
    badge: '/icons/badge-96x96.png',
    requireInteraction: true,
    actions: [
      { action: 'view', title: 'View Timetable' },
      { action: 'close', title: 'Close' },
    ],
  },
  [NotificationType.SYSTEM_ANNOUNCEMENT]: {
    icon: '/icons/announcement-icon.png',
    badge: '/icons/badge-96x96.png',
    requireInteraction: false,
    actions: [
      { action: 'view', title: 'View Details' },
      { action: 'close', title: 'Close' },
    ],
  },
  [NotificationType.MODULE_UPDATE]: {
    icon: '/icons/module-icon.png',
    badge: '/icons/badge-96x96.png',
    requireInteraction: false,
    actions: [
      { action: 'view', title: 'View Module' },
      { action: 'close', title: 'Close' },
    ],
  },
};

/**
 * Notification permission status
 */
export type NotificationPermissionStatus = 'default' | 'granted' | 'denied';

/**
 * Notification settings interface
 */
export interface NotificationSettings {
  enabled: boolean;
  types: {
    [key in NotificationType]: boolean;
  };
}

/**
 * Default notification settings
 */
export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  types: {
    [NotificationType.NEW_RESULTS]: true,
    [NotificationType.PAYMENT_DUE]: true,
    [NotificationType.REGISTRATION_OPEN]: true,
    [NotificationType.ATTENDANCE_MARKED]: true,
    [NotificationType.TICKET_RESPONSE]: true,
    [NotificationType.EXAM_TIMETABLE]: true,
    [NotificationType.SYSTEM_ANNOUNCEMENT]: true,
    [NotificationType.MODULE_UPDATE]: true,
  },
};
