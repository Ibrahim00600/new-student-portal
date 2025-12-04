import { NextRequest } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { gender: string } }
) {
  try {
    const gender = params.gender?.toLowerCase();
    console.log(`[HOSTEL] Loading hostels for gender: ${gender}`);
    
    // Sample hostel data for different genders
    const maleHostels = [
      {
        id: 1,
        name: 'Victory Hall',
        gender: 'male',
        totalRooms: 120,
        availableRooms: 15,
        pricePerSemester: 45000,
        facilities: ['WiFi', 'Security', 'Common Room', 'Study Area'],
        location: 'Main Campus',
        description: 'Modern male hostel with excellent facilities',
        image: '/images/victory-hall.jpg'
      },
      {
        id: 2,
        name: 'Excellence Lodge',
        gender: 'male',
        totalRooms: 80,
        availableRooms: 8,
        pricePerSemester: 50000,
        facilities: ['WiFi', '24/7 Security', 'Gym', 'Laundry', 'AC'],
        location: 'New Campus',
        description: 'Premium male accommodation with air conditioning',
        image: '/images/excellence-lodge.jpg'
      },
      {
        id: 3,
        name: 'Scholars Block',
        gender: 'male',
        totalRooms: 100,
        availableRooms: 22,
        pricePerSemester: 42000,
        facilities: ['WiFi', 'Security', 'Study Hall', 'Recreation'],
        location: 'Main Campus',
        description: 'Traditional male hostel focused on academics',
        image: '/images/scholars-block.jpg'
      }
    ];

    const femaleHostels = [
      {
        id: 4,
        name: 'Grace Hall',
        gender: 'female',
        totalRooms: 100,
        availableRooms: 12,
        pricePerSemester: 47000,
        facilities: ['WiFi', 'Security', 'Beauty Salon', 'Study Area'],
        location: 'Main Campus',
        description: 'Comfortable female hostel with modern amenities',
        image: '/images/grace-hall.jpg'
      },
      {
        id: 5,
        name: 'Queens Lodge',
        gender: 'female',
        totalRooms: 90,
        availableRooms: 18,
        pricePerSemester: 52000,
        facilities: ['WiFi', '24/7 Security', 'Spa', 'Laundry', 'AC'],
        location: 'New Campus',
        description: 'Luxury female accommodation with spa facilities',
        image: '/images/queens-lodge.jpg'
      },
      {
        id: 6,
        name: 'Wisdom Court',
        gender: 'female',
        totalRooms: 110,
        availableRooms: 25,
        pricePerSemester: 44000,
        facilities: ['WiFi', 'Security', 'Library', 'Common Kitchen'],
        location: 'Main Campus',
        description: 'Traditional female hostel with library access',
        image: '/images/wisdom-court.jpg'
      }
    ];

    let hostels = [];
    if (gender === 'male') {
      hostels = maleHostels;
    } else if (gender === 'female') {
      hostels = femaleHostels;
    } else {
      // Return all if gender not specified
      hostels = [...maleHostels, ...femaleHostels];
    }

    console.log(`[HOSTEL] Found ${hostels.length} hostels for ${gender}`);
    
    return new Response(JSON.stringify({
      success: true,
      data: hostels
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
      error: 'Failed to load hostels'
    }), { status: 500 });
  }
}