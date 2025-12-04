import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const format = url.searchParams.get('format') || 'json';
    const semester = url.searchParams.get('semester') || '25A';
    
    console.log(`[TIMETABLE] Exporting timetable in ${format} format for semester ${semester}`);
    
    // Get the weekly timetable data
    const weeklyResponse = await fetch(`${url.origin}/api/timetable/weekly`);
    const weeklyData = await weeklyResponse.json();
    
    if (format === 'csv') {
      const csvContent = generateCSV(weeklyData.data);
      
      return new Response(csvContent, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="timetable-${semester}.csv"`,
          'Cache-Control': 'public, max-age=300'
        }
      });
    }
    
    // Default JSON export
    return new Response(JSON.stringify({
      success: true,
      data: weeklyData.data,
      exportDate: new Date().toISOString(),
      format: 'json'
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="timetable-${semester}.json"`,
        'Cache-Control': 'public, max-age=300'
      }
    });
  } catch (error) {
    console.error('[TIMETABLE] Export error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to export timetable'
    }), { status: 500 });
  }
}

function generateCSV(timetableData) {
  const headers = ['Day', 'Time', 'Module Code', 'Module Name', 'Lecturer', 'Venue', 'Type'];
  let csvContent = headers.join(',') + '\n';
  
  Object.entries(timetableData.schedule).forEach(([day, classes]) => {
    classes.forEach(classItem => {
      const row = [
        day,
        classItem.time,
        classItem.moduleCode,
        classItem.moduleName,
        classItem.lecturer,
        classItem.venue,
        classItem.type
      ].map(field => `"${field}"`).join(',');
      csvContent += row + '\n';
    });
  });
  
  return csvContent;
}