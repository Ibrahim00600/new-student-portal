import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('[MY-ROOM] Loading room assignment for khalfani0003...');
    
    // Check if student has a room assignment
    const roomAssignment = null; // Set to null for new student
    
    if (roomAssignment) {
      return new Response(JSON.stringify({
        success: true,
        data: {
          hasRoom: true,
          room: roomAssignment
        }
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=300'
        }
      });
    } else {
      return new Response(JSON.stringify({
        success: true,
        data: {
          hasRoom: false,
          message: 'You have not been assigned a room yet. Please reserve a room from the available options.'
        }
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=300'
        }
      });
    }
  } catch (error) {
    console.error('[MY-ROOM] Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load room assignment'
    }), { status: 500 });
  }
}