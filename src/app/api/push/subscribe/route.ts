/**
 * Push Subscription API Route
 * Handles push notification subscription management
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth-request';

/**
 * POST /api/push/subscribe
 * Subscribe to push notifications
 */
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { subscription, studentId } = body;

    // Validate request body
    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return NextResponse.json(
        { error: 'Invalid subscription data' },
        { status: 400 }
      );
    }

    // Verify student exists and matches authenticated user
    if (auth.studentId !== studentId) {
      return NextResponse.json(
        { error: 'Unauthorized: Student ID mismatch' },
        { status: 403 }
      );
    }

    // Store subscription in database
    // Note: You may need to add a PushSubscription table to your Prisma schema
    // For now, we'll store it in a JSON field or create a new table

    // Option 1: Create/Update in a dedicated table (recommended)
    const pushSubscription = await prisma.$executeRaw`
      INSERT INTO push_subscriptions (student_id, endpoint, p256dh_key, auth_key, created_at, updated_at)
      VALUES (${studentId}, ${subscription.endpoint}, ${subscription.keys.p256dh}, ${subscription.keys.auth}, NOW(), NOW())
      ON DUPLICATE KEY UPDATE
        endpoint = VALUES(endpoint),
        p256dh_key = VALUES(p256dh_key),
        auth_key = VALUES(auth_key),
        updated_at = NOW()
    `;

    console.log(`Push subscription saved for student: ${studentId}`);

    return NextResponse.json({
      success: true,
      message: 'Push subscription saved successfully',
    });
  } catch (error) {
    console.error('Error saving push subscription:', error);

    // Check if it's a database table error (table doesn't exist)
    if (error instanceof Error && error.message.includes("doesn't exist")) {
      return NextResponse.json(
        {
          error: 'Push subscriptions table not configured',
          message: 'Please run database migrations to create push_subscriptions table',
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to save push subscription' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/push/subscribe
 * Unsubscribe from push notifications
 */
export async function DELETE(request: NextRequest) {
  try {
    // Verify authentication
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { studentId } = body;

    // Verify student matches authenticated user
    if (auth.studentId !== studentId) {
      return NextResponse.json(
        { error: 'Unauthorized: Student ID mismatch' },
        { status: 403 }
      );
    }

    // Delete subscription from database
    await prisma.$executeRaw`
      DELETE FROM push_subscriptions
      WHERE student_id = ${studentId}
    `;

    console.log(`Push subscription deleted for student: ${studentId}`);

    return NextResponse.json({
      success: true,
      message: 'Push subscription deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting push subscription:', error);
    return NextResponse.json(
      { error: 'Failed to delete push subscription' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/push/subscribe
 * Get current push subscription status
 */
export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const studentId = auth.studentId;

    // Get subscription from database
    const subscription = await prisma.$queryRaw<any[]>`
      SELECT endpoint, p256dh_key, auth_key, created_at, updated_at
      FROM push_subscriptions
      WHERE student_id = ${studentId}
      LIMIT 1
    `;

    if (!subscription || subscription.length === 0) {
      return NextResponse.json({
        subscribed: false,
        subscription: null,
      });
    }

    return NextResponse.json({
      subscribed: true,
      subscription: {
        endpoint: subscription[0].endpoint,
        keys: {
          p256dh: subscription[0].p256dh_key,
          auth: subscription[0].auth_key,
        },
        createdAt: subscription[0].created_at,
        updatedAt: subscription[0].updated_at,
      },
    });
  } catch (error) {
    console.error('Error getting push subscription:', error);
    return NextResponse.json(
      { error: 'Failed to get push subscription' },
      { status: 500 }
    );
  }
}
