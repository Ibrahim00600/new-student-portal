'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, User } from 'lucide-react';

// Ultra-safe timetable component with no external dependencies
export default function TimetablePage() {
  const [timetableData, setTimetableData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    
    const loadTimetable = async () => {
      try {
        const response = await fetch('/api/timetable/weekly');
        if (!response.ok) {
          throw new Error('Failed to load timetable');
        }
        
        const data = await response.json();
        
        if (mounted && data.success) {
          setTimetableData(data.data);
          setError(null);
        } else if (mounted) {
          setError('No timetable data available');
        }
      } catch (err) {
        if (mounted) {
          setError('Unable to load timetable. Please try again.');
          console.error('Timetable error:', err);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadTimetable();
    
    return () => {
      mounted = false;
    };
  }, []);

  // Safe status badge component
  const StatusBadge = ({ status }) => {
    const statusConfig = {
      ongoing: { label: 'Ongoing', color: 'bg-green-500' },
      upcoming: { label: 'Next', color: 'bg-blue-500' },
      completed: { label: 'Done', color: 'bg-gray-500' },
      scheduled: { label: 'Scheduled', color: 'bg-purple-500' }
    };
    
    const config = statusConfig[status] || statusConfig.scheduled;
    
    return (
      <Badge className={`${config.color} text-white text-xs`}>
        {config.label}
      </Badge>
    );
  };

  // Safe class component
  const ClassItem = ({ classData, index }) => {
    if (!classData) return null;
    
    return (
      <div 
        key={index}
        className="flex items-start space-x-3 p-3 rounded-lg border mb-3"
        style={{ borderLeft: `4px solid ${classData.color || '#6B7280'}` }}
      >
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h4 className="font-medium text-sm">{classData.moduleCode || 'N/A'}</h4>
            <StatusBadge status={classData.status || 'scheduled'} />
          </div>
          <p className="text-sm text-muted-foreground mb-2">
            {classData.moduleName || 'No module name'}
          </p>
          
          <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>{classData.time || 'No time'}</span>
            </div>
            <div className="flex items-center space-x-1">
              <MapPin className="w-3 h-3" />
              <span>{classData.venue || 'No venue'}</span>
            </div>
            <div className="flex items-center space-x-1">
              <User className="w-3 h-3" />
              <span>{classData.lecturer || 'No lecturer'}</span>
            </div>
            <div>
              <span className="capitalize">{classData.type || 'Lecture'}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Safe day component
  const DaySchedule = ({ day, classes }) => {
    const dayClasses = Array.isArray(classes) ? classes : [];
    
    return (
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-lg">{day}</CardTitle>
        </CardHeader>
        <CardContent>
          {(dayClasses && dayClasses.length > 0) ? (
            <div>
              {(dayClasses || []).map((classItem, index) => (
                <ClassItem 
                  key={classItem.id || index} 
                  classData={classItem} 
                  index={index}
                />
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">
              No classes scheduled
            </p>
          )}
        </CardContent>
      </Card>
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Weekly Timetable</h1>
          <div className="space-y-4">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => (
              <Card key={day} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-gray-200 rounded w-24"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="h-16 bg-gray-200 rounded"></div>
                    <div className="h-16 bg-gray-200 rounded"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Weekly Timetable</h1>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-red-500 mb-2">⚠️</div>
                <p className="text-muted-foreground mb-4">{error}</p>
                <button 
                  onClick={() => window.location.reload()} 
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Try Again
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Main content
  const schedule = timetableData?.schedule || {};
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="container mx-auto p-6">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Weekly Timetable</h1>
          <p className="text-muted-foreground">
            {timetableData?.weekStartDate && timetableData?.weekEndDate ? (
              `Week of ${timetableData.weekStartDate} to ${timetableData.weekEndDate}`
            ) : (
              'Current week schedule'
            )}
            {timetableData?.semester && ` • Semester ${timetableData.semester}`}
          </p>
        </div>

        {timetableData?.summary && (
          <Card>
            <CardHeader>
              <CardTitle>Weekly Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {timetableData.summary.totalClasses || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Classes</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {timetableData.summary.totalHours || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Hours</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {timetableData.summary.modulesCount || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Modules</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div>
          {days.map(day => (
            <DaySchedule 
              key={day} 
              day={day} 
              classes={schedule[day]} 
            />
          ))}
        </div>
      </div>
    </div>
  );
}