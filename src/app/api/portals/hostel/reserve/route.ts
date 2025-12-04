import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { hostelId, roomId, bedNumber } = body;
    
    console.log(`[RESERVE] Reserving room ${roomId} in hostel ${hostelId} for khalfani0003`);
    
    // Simulate room reservation
    const reservation = {
      id: Date.now(),
      studentId: 'khalfani0003',
      hostelId: hostelId,
      roomId: roomId,
      bedNumber: bedNumber || 1,
      reservationDate: new Date().toISOString(),
      semester: '25A',
      status: 'confirmed',
      amount: 45000
    };
    
    console.log('[RESERVE] Room reserved successfully');
    
    return new Response(JSON.stringify({
      success: true,
      data: reservation,
      message: 'Room reserved successfully! Please proceed to payment.'
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error('[RESERVE] Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to reserve room'
    }), { status: 500 });
  }
}