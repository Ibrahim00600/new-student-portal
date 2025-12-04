import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('[TIMETABLE] Loading weekly timetable for khalfani0003...');
    
    // Get current day and time for status calculation
    const currentDay = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const currentTime = new Date().toTimeString().slice(0, 5);
    
    const weeklyTimetable = {
      studentId: 'khalfani0003',
      semester: '25A',
      weekStartDate: getWeekStartDate(),
      weekEndDate: getWeekEndDate(),
      lastUpdated: new Date().toISOString(),
      schedule: {
        Monday: [
          {
            id: 1,
            time: '08:00-10:00',
            moduleCode: 'CSC101',
            moduleName: 'Introduction to Programming',
            lecturer: 'Dr. Smith',
            venue: 'Lab 1',
            type: 'Lecture',
            color: '#3B82F6',
            status: isCurrentClass('Monday', '08:00', '10:00', currentDay, currentTime)
          },
          {
            id: 2,
            time: '14:00-16:00',
            moduleCode: 'GNS101',
            moduleName: 'General Studies',
            lecturer: 'Dr. Davis',
            venue: 'Auditorium',
            type: 'Lecture',
            color: '#8B5CF6',
            status: isCurrentClass('Monday', '14:00', '16:00', currentDay, currentTime)
          }
        ],
        Tuesday: [
          {
            id: 3,
            time: '10:00-12:00',
            moduleCode: 'CSC102',
            moduleName: 'Computer Fundamentals',
            lecturer: 'Dr. Jones',
            venue: 'Room A1',
            type: 'Lecture',
            color: '#10B981',
            status: isCurrentClass('Tuesday', '10:00', '12:00', currentDay, currentTime)
          },
          {
            id: 4,
            time: '16:00-18:00',
            moduleCode: 'MTH101',
            moduleName: 'Mathematics I',
            lecturer: 'Prof. Wilson',
            venue: 'Room B2',
            type: 'Tutorial',
            color: '#F59E0B',
            status: isCurrentClass('Tuesday', '16:00', '18:00', currentDay, currentTime)
          }
        ],
        Wednesday: [
          {
            id: 5,
            time: '08:00-10:00',
            moduleCode: 'PHY101',
            moduleName: 'Physics I',
            lecturer: 'Dr. Brown',
            venue: 'Physics Lab',
            type: 'Practical',
            color: '#EF4444',
            status: isCurrentClass('Wednesday', '08:00', '10:00', currentDay, currentTime)
          },
          {
            id: 6,
            time: '14:00-16:00',
            moduleCode: 'CSC101',
            moduleName: 'Introduction to Programming',
            lecturer: 'Dr. Smith',
            venue: 'Lab 2',
            type: 'Practical',
            color: '#3B82F6',
            status: isCurrentClass('Wednesday', '14:00', '16:00', currentDay, currentTime)
          }
        ],
        Thursday: [
          {
            id: 7,
            time: '10:00-12:00',
            moduleCode: 'MTH101',
            moduleName: 'Mathematics I',
            lecturer: 'Prof. Wilson',
            venue: 'Room A2',
            type: 'Lecture',
            color: '#F59E0B',
            status: isCurrentClass('Thursday', '10:00', '12:00', currentDay, currentTime)
          },
          {
            id: 8,
            time: '16:00-18:00',
            moduleCode: 'PHY101',
            moduleName: 'Physics I',
            lecturer: 'Dr. Brown',
            venue: 'Room C1',
            type: 'Lecture',
            color: '#EF4444',
            status: isCurrentClass('Thursday', '16:00', '18:00', currentDay, currentTime)
          }
        ],
        Friday: [
          {
            id: 9,
            time: '08:00-10:00',
            moduleCode: 'CSC102',
            moduleName: 'Computer Fundamentals',
            lecturer: 'Dr. Jones',
            venue: 'Lab 3',
            type: 'Practical',
            color: '#10B981',
            status: isCurrentClass('Friday', '08:00', '10:00', currentDay, currentTime)
          },
          {
            id: 10,
            time: '12:00-14:00',
            moduleCode: 'GNS101',
            moduleName: 'General Studies',
            lecturer: 'Dr. Davis',
            venue: 'Room D1',
            type: 'Tutorial',
            color: '#8B5CF6',
            status: isCurrentClass('Friday', '12:00', '14:00', currentDay, currentTime)
          }
        ]
      },
      summary: {
        totalClasses: 10,
        totalHours: 20,
        modulesCount: 5,
        practicalHours: 6,
        lectureHours: 12,
        tutorialHours: 2
      }
    };
    
    // Transform data to match frontend expectations
    const transformedData = {
      ...weeklyTimetable.schedule,
      summary: weeklyTimetable.summary,
      studentId: weeklyTimetable.studentId,
      semester: weeklyTimetable.semester,
      lastUpdated: weeklyTimetable.lastUpdated
    };

    // Transform time format for each day
    Object.keys(transformedData).forEach(day => {
      if (Array.isArray(transformedData[day])) {
        transformedData[day] = transformedData[day].map(cls => {
          const [startTime, endTime] = cls.time.split('-');
          return {
            ...cls,
            startTime: startTime,
            endTime: endTime,
            day: day
          };
        });
      }
    });
    
    console.log('[TIMETABLE] Weekly timetable loaded successfully');
    return new Response(JSON.stringify({
      success: true,
      data: transformedData
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=600, s-maxage=300', // 10 min cache, 5 min shared cache
        'ETag': `"timetable-${weeklyTimetable.studentId}-${weeklyTimetable.semester}"`,
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff'
      }
    });
  } catch (error) {
    console.error('[TIMETABLE] Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load weekly timetable'
    }), { status: 500 });
  }
}

function isCurrentClass(classDay, startTime, endTime, currentDay, currentTime) {
  if (classDay !== currentDay) return 'scheduled';
  
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  const current = timeToMinutes(currentTime);
  
  if (current >= start && current <= end) return 'ongoing';
  if (current < start) return 'upcoming';
  return 'completed';
}

function timeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

function getWeekStartDate() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);
  return monday.toISOString().split('T')[0];
}

function getWeekEndDate() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const fridayOffset = dayOfWeek === 0 ? -2 : 5 - dayOfWeek;
  const friday = new Date(today);
  friday.setDate(today.getDate() + fridayOffset);
  return friday.toISOString().split('T')[0];
}