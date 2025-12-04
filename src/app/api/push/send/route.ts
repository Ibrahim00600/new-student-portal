/**
 * Push Send API Route
 * Sends push notifications to subscribed users
 *
 * NOTE: This requires the 'web-push' package to be installed
 * Run: npm install web-push
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth-request';
import { NotificationType, NOTIFICATION_CONFIGS } from '@/lib/pwa/notification-types';

// Import web-push (will need to be installed)
// import webpush from 'web-push';

// Configure web-push with VAPID keys
// const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';
// const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '';
// const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:admin@cosmopolitan.ac.za';

// webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

/**
 * POST /api/push/send
 * Send push notification to a specific student or all students
 */
export async function POST(request: NextRequest) {
  try {
    // Verify authentication (only admin/system should send notifications)
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { studentId, studentIds, type, title, body: notificationBody, data } = body;

    // Validate notification type
    if (!type || !Object.values(NotificationType).includes(type)) {
      return NextResponse.json(
        { error: 'Invalid notification type' },
        { status: 400 }
      );
    }

    // Validate notification content
    if (!title || !notificationBody) {
      return NextResponse.json(
        { error: 'Title and body are required' },
        { status: 400 }
      );
    }

    // Get notification config for this type
    const config = NOTIFICATION_CONFIGS[type as NotificationType];

    // Prepare notification payload
    const notificationPayload = {
      title,
      body: notificationBody,
      icon: config.icon || '/icons/icon-192x192.png',
      badge: config.badge || '/icons/badge-96x96.png',
      tag: type,
      data: {
        type,
        ...data,
        url: data?.url || '/dashboard',
      },
      actions: config.actions || [],
      requireInteraction: config.requireInteraction ?? false,
    };

    // Determine target students
    let targetStudentIds: string[] = [];
    if (studentId) {
      targetStudentIds = [studentId];
    } else if (studentIds && Array.isArray(studentIds)) {
      targetStudentIds = studentIds;
    } else {
      // Send to all subscribed students (use with caution)
      return NextResponse.json(
        { error: 'Broadcasting to all students not implemented for safety' },
        { status: 400 }
      );
    }

    // Get subscriptions for target students
    const subscriptions = await prisma.$queryRaw<any[]>`
      SELECT student_id, endpoint, p256dh_key, auth_key
      FROM push_subscriptions
      WHERE student_id IN (${targetStudentIds.join(',')})
    `;

    if (!subscriptions || subscriptions.length === 0) {
      return NextResponse.json(
        { error: 'No push subscriptions found for target students' },
        { status: 404 }
      );
    }

    // Send notifications (requires web-push library)
    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[],
    };

    // NOTE: Uncomment when web-push is installed
    /*
    for (const subscription of subscriptions) {
      try {
        const pushSubscription = {
          endpoint: subscription.endpoint,
          keys: {
            p256dh: subscription.p256dh_key,
            auth: subscription.auth_key,
          },
        };

        await webpush.sendNotification(
          pushSubscription,
          JSON.stringify(notificationPayload)
        );

        results.success++;
        console.log(`Notification sent to student: ${subscription.student_id}`);
      } catch (error) {
        results.failed++;
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        results.errors.push(`Student ${subscription.student_id}: ${errorMsg}`);
        console.error(`Failed to send notification to student ${subscription.student_id}:`, error);

        // If subscription is no longer valid, remove it
        if (error instanceof Error && (error.message.includes('410') || error.message.includes('404'))) {
          await prisma.$executeRaw`
            DELETE FROM push_subscriptions
            WHERE student_id = ${subscription.student_id}
          `;
          console.log(`Removed invalid subscription for student: ${subscription.student_id}`);
        }
      }
    }
    */

    // Temporary response until web-push is installed
    console.log('Push notification would be sent to:', targetStudentIds);
    console.log('Notification payload:', notificationPayload);

    return NextResponse.json({
      success: true,
      message: 'Push notification API configured',
      note: 'Install web-push package to enable actual push sending',
      targets: targetStudentIds.length,
      // results, // Uncomment when web-push is installed
    });
  } catch (error) {
    console.error('Error sending push notification:', error);
    return NextResponse.json(
      { error: 'Failed to send push notification' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/push/send/batch
 * Send push notification to multiple students with different content
 */
export async function PUT(request: NextRequest) {
  try {
    // Verify authentication
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { notifications } = body;

    // Validate batch notifications
    if (!Array.isArray(notifications) || notifications.length === 0) {
      return NextResponse.json(
        { error: 'Invalid batch notifications format' },
        { status: 400 }
      );
    }

    const results = {
      total: notifications.length,
      success: 0,
      failed: 0,
      errors: [] as string[],
    };

    // Process each notification
    for (const notification of notifications) {
      try {
        // Send individual notification
        const response = await fetch(`${request.nextUrl.origin}/api/push/send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Cookie: request.headers.get('Cookie') || '',
          },
          body: JSON.stringify(notification),
        });

        if (response.ok) {
          results.success++;
        } else {
          results.failed++;
          results.errors.push(`Failed for student ${notification.studentId}`);
        }
      } catch (error) {
        results.failed++;
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        results.errors.push(`Student ${notification.studentId}: ${errorMsg}`);
      }
    }

    return NextResponse.json({
      success: true,
      results,
    });
  } catch (error) {
    console.error('Error sending batch push notifications:', error);
    return NextResponse.json(
      { error: 'Failed to send batch push notifications' },
      { status: 500 }
    );
  }
}
