import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const recentAttendance = [
      {
        id: 1,
        moduleCode: 'CSC101',
        moduleName: 'Introduction to Programming',
        date: '2024-11-29',
        time: '08:00-10:00',
        topic: 'Object-Oriented Programming Review',
        status: 'present',
        lecturer: 'Dr. Smith',
        venue: 'Lab 1'
      },
      {
        id: 2,
        moduleCode: 'MTH101',
        moduleName: 'Mathematics I',
        date: '2024-11-28',
        time: '10:00-12:00',
        topic: 'Calculus Applications',
        status: 'present',
        lecturer: 'Prof. Wilson',
        venue: 'Room A1'
      },
      {
        id: 3,
        moduleCode: 'PHY101',
        moduleName: 'Physics I',
        date: '2024-11-27',
        time: '14:00-16:00',
        topic: 'Wave Motion',
        status: 'present',
        lecturer: 'Dr. Brown',
        venue: 'Physics Lab'
      },
      {
        id: 4,
        moduleCode: 'CSC102',
        moduleName: 'Computer Fundamentals',
        date: '2024-11-26',
        time: '16:00-18:00',
        topic: 'Computer Networks',
        status: 'present',
        lecturer: 'Dr. Jones',
        venue: 'Room B2'
      },
      {
        id: 5,
        moduleCode: 'GNS101',
        moduleName: 'General Studies',
        date: '2024-11-25',
        time: '08:00-10:00',
        topic: 'Critical Thinking Skills',
        status: 'present',
        lecturer: 'Dr. Davis',
        venue: 'Auditorium'
      }
    ];
    
    return new Response(JSON.stringify({
      success: true,
      data: recentAttendance
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300'
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load recent attendance'
    }), { status: 500 });
  }
}