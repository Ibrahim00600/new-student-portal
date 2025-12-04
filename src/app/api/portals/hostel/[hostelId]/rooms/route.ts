import { NextRequest } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { hostelId: string } }
) {
  try {
    const hostelId = parseInt(params.hostelId);
    console.log(`[HOSTEL] Loading rooms for hostel: ${hostelId}`);
    
    // Sample rooms data
    const rooms = [
      {
        id: 1,
        hostelId: hostelId,
        roomNumber: 'R101',
        type: 'Single',
        capacity: 1,
        occupied: 0,
        pricePerSemester: 45000,
        facilities: ['Bed', 'Desk', 'Wardrobe', 'Fan'],
        available: true
      },
      {
        id: 2,
        hostelId: hostelId,
        roomNumber: 'R102',
        type: 'Double',
        capacity: 2,
        occupied: 1,
        pricePerSemester: 35000,
        facilities: ['2 Beds', '2 Desks', '2 Wardrobes', 'Fan'],
        available: true
      },
      {
        id: 3,
        hostelId: hostelId,
        roomNumber: 'R103',
        type: 'Triple',
        capacity: 3,
        occupied: 2,
        pricePerSemester: 30000,
        facilities: ['3 Beds', '3 Desks', '3 Wardrobes', 'Fan'],
        available: true
      },
      {
        id: 4,
        hostelId: hostelId,
        roomNumber: 'R104',
        type: 'Single',
        capacity: 1,
        occupied: 1,
        pricePerSemester: 45000,
        facilities: ['Bed', 'Desk', 'Wardrobe', 'AC'],
        available: false
      }
    ];

    const availableRooms = rooms.filter(room => room.available);
    
    console.log(`[HOSTEL] Found ${availableRooms.length} available rooms`);
    
    return new Response(JSON.stringify({
      success: true,
      data: availableRooms
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300'
      }
    });
  } catch (error) {
    console.error('[HOSTEL] Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load rooms'
    }), { status: 500 });
  }
}