/**
 * Session Management Utilities
 *
 * Handles user session tracking, validation, and cleanup.
 * Supports session timeout, concurrent session limits, and device tracking.
 */

import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

// Configuration
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes inactivity
const MAX_CONCURRENT_SESSIONS = 5; // Maximum sessions per user
const SESSION_CLEANUP_INTERVAL = 60 * 60 * 1000; // 1 hour

/**
 * Session data interface
 */
export interface SessionData {
  id: string;
  studentId: string;
  token: string;
  expiresAt: Date;
  lastActivity: Date;
  ipAddress?: string;
  userAgent?: string;
  deviceFingerprint?: string;
}

/**
 * Create a new session for a user
 *
 * @param studentId - Student ID
 * @param ipAddress - Client IP address
 * @param userAgent - Browser user agent
 * @returns Promise<SessionData>
 */
export async function createSession(
  studentId: string,
  ipAddress?: string,
  userAgent?: string
): Promise<SessionData> {
  try {
    // Generate session token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + SESSION_TIMEOUT);

    // Create device fingerprint
    const deviceFingerprint = generateDeviceFingerprint(ipAddress, userAgent);

    // Check concurrent sessions and cleanup if needed
    await enforceSessionLimit(studentId);

    // Create session in database (if you have a Session model)
    // For now, we'll return the session data
    // In production, store this in a database table or Redis

    const session: SessionData = {
      id: crypto.randomUUID(),
      studentId,
      token,
      expiresAt,
      lastActivity: new Date(),
      ipAddress,
      userAgent,
      deviceFingerprint,
    };

    // Store session (implement based on your storage strategy)
    await storeSession(session);

    return session;
  } catch (error) {
    console.error('[Session] Error creating session:', error);
    throw new Error('Failed to create session');
  }
}

/**
 * Validate a session token
 *
 * @param token - Session token
 * @returns Promise<SessionData | null>
 */
export async function validateSession(token: string): Promise<SessionData | null> {
  try {
    // Retrieve session from storage
    const session = await getSession(token);

    if (!session) {
      return null;
    }

    // Check if session has expired
    if (new Date() > session.expiresAt) {
      await destroySession(token);
      return null;
    }

    // Check for inactivity timeout
    const inactivityTime = Date.now() - session.lastActivity.getTime();
    if (inactivityTime > SESSION_TIMEOUT) {
      await destroySession(token);
      return null;
    }

    // Update last activity
    await updateSessionActivity(token);

    return session;
  } catch (error) {
    console.error('[Session] Error validating session:', error);
    return null;
  }
}

/**
 * Update session activity timestamp
 *
 * @param token - Session token
 */
export async function updateSessionActivity(token: string): Promise<void> {
  try {
    // Update session in storage
    const session = await getSession(token);
    if (session) {
      session.lastActivity = new Date();
      session.expiresAt = new Date(Date.now() + SESSION_TIMEOUT);
      await storeSession(session);
    }
  } catch (error) {
    console.error('[Session] Error updating session activity:', error);
  }
}

/**
 * Destroy a session
 *
 * @param token - Session token
 */
export async function destroySession(token: string): Promise<void> {
  try {
    await removeSession(token);
  } catch (error) {
    console.error('[Session] Error destroying session:', error);
  }
}

/**
 * Destroy all sessions for a user
 *
 * @param studentId - Student ID
 */
export async function destroyAllUserSessions(studentId: string): Promise<void> {
  try {
    const sessions = await getUserSessions(studentId);
    for (const session of sessions) {
      await destroySession(session.token);
    }
  } catch (error) {
    console.error('[Session] Error destroying all user sessions:', error);
  }
}

/**
 * Get all active sessions for a user
 *
 * @param studentId - Student ID
 * @returns Promise<SessionData[]>
 */
export async function getUserSessions(studentId: string): Promise<SessionData[]> {
  try {
    // Retrieve all sessions for user from storage
    const sessions = await getAllSessions();
    return sessions.filter(
      (s) => s.studentId === studentId && new Date() < s.expiresAt
    );
  } catch (error) {
    console.error('[Session] Error getting user sessions:', error);
    return [];
  }
}

/**
 * Enforce maximum concurrent sessions per user
 *
 * @param studentId - Student ID
 */
async function enforceSessionLimit(studentId: string): Promise<void> {
  try {
    const sessions = await getUserSessions(studentId);

    if (sessions.length >= MAX_CONCURRENT_SESSIONS) {
      // Sort by last activity and remove oldest sessions
      sessions.sort(
        (a, b) => a.lastActivity.getTime() - b.lastActivity.getTime()
      );

      const sessionsToRemove = sessions.slice(
        0,
        sessions.length - MAX_CONCURRENT_SESSIONS + 1
      );

      for (const session of sessionsToRemove) {
        await destroySession(session.token);
      }
    }
  } catch (error) {
    console.error('[Session] Error enforcing session limit:', error);
  }
}

/**
 * Generate a device fingerprint
 *
 * @param ipAddress - Client IP address
 * @param userAgent - Browser user agent
 * @returns string
 */
export function generateDeviceFingerprint(
  ipAddress?: string,
  userAgent?: string
): string {
  const data = `${ipAddress || 'unknown'}-${userAgent || 'unknown'}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Clean up expired sessions
 * Should be run periodically (e.g., via cron job)
 */
export async function cleanupExpiredSessions(): Promise<number> {
  try {
    const sessions = await getAllSessions();
    const now = new Date();
    let removed = 0;

    for (const session of sessions) {
      if (now > session.expiresAt) {
        await destroySession(session.token);
        removed++;
      }
    }

    console.log(`[Session] Cleaned up ${removed} expired sessions`);
    return removed;
  } catch (error) {
    console.error('[Session] Error cleaning up sessions:', error);
    return 0;
  }
}

/**
 * Check if session is from a new device
 *
 * @param studentId - Student ID
 * @param deviceFingerprint - Device fingerprint
 * @returns Promise<boolean>
 */
export async function isNewDevice(
  studentId: string,
  deviceFingerprint: string
): Promise<boolean> {
  try {
    const sessions = await getUserSessions(studentId);
    return !sessions.some((s) => s.deviceFingerprint === deviceFingerprint);
  } catch (error) {
    console.error('[Session] Error checking new device:', error);
    return true;
  }
}

// In-memory session storage (for development)
// In production, use Redis or database
const sessionStore = new Map<string, SessionData>();

/**
 * Store session (implementation depends on your storage strategy)
 */
async function storeSession(session: SessionData): Promise<void> {
  sessionStore.set(session.token, session);
}

/**
 * Get session from storage
 */
async function getSession(token: string): Promise<SessionData | null> {
  return sessionStore.get(token) || null;
}

/**
 * Remove session from storage
 */
async function removeSession(token: string): Promise<void> {
  sessionStore.delete(token);
}

/**
 * Get all sessions from storage
 */
async function getAllSessions(): Promise<SessionData[]> {
  return Array.from(sessionStore.values());
}

/**
 * Start automatic session cleanup
 * Call this once when your application starts
 */
export function startSessionCleanup(): void {
  setInterval(() => {
    cleanupExpiredSessions();
  }, SESSION_CLEANUP_INTERVAL);

  console.log('[Session] Automatic session cleanup started');
}

/**
 * Get session statistics
 */
export async function getSessionStats(): Promise<{
  totalActiveSessions: number;
  uniqueUsers: number;
  oldestSession: Date | null;
  newestSession: Date | null;
}> {
  try {
    const sessions = await getAllSessions();
    const activeSessions = sessions.filter((s) => new Date() < s.expiresAt);
    const uniqueUsers = new Set(activeSessions.map((s) => s.studentId)).size;

    const sortedByActivity = [...activeSessions].sort(
      (a, b) => a.lastActivity.getTime() - b.lastActivity.getTime()
    );

    return {
      totalActiveSessions: activeSessions.length,
      uniqueUsers,
      oldestSession:
        sortedByActivity[0]?.lastActivity || null,
      newestSession:
        sortedByActivity[sortedByActivity.length - 1]?.lastActivity || null,
    };
  } catch (error) {
    console.error('[Session] Error getting session stats:', error);
    return {
      totalActiveSessions: 0,
      uniqueUsers: 0,
      oldestSession: null,
      newestSession: null,
    };
  }
}
