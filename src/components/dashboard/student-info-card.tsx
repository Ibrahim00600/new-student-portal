'use client';

import { motion } from 'framer-motion';
import { Mail, Phone, User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import type { DashboardData } from '@/types/dashboard';

interface StudentInfoCardProps {
  data?: DashboardData['student'];
  isLoading?: boolean;
}

export function StudentInfoCard({ data, isLoading }: StudentInfoCardProps) {
  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col items-center space-y-4">
            <Skeleton className="h-24 w-24 rounded-full" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-20 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const getInitials = () => {
    if (!data?.name) return '?';
    const names = data.name.split(' ').filter(Boolean);
    return names.length > 1
      ? `${names[0].charAt(0)}${names[names.length - 1].charAt(0)}`
      : names[0]?.charAt(0) || '?';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="h-full"
    >
      <Card className="h-full overflow-hidden border-0 bg-white/80 shadow-lg backdrop-blur-md transition-shadow hover:shadow-xl">
        <CardContent className="p-6">
          {/* Avatar and Name */}
          <div className="flex flex-col items-center space-y-4">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
            >
              <Avatar className="h-24 w-24 border-4 border-white shadow-lg">
                <AvatarImage src={data.photo} alt={data.name} />
                <AvatarFallback className="bg-gradient-to-br from-blue-600 to-blue-400 text-2xl font-bold text-white">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
            </motion.div>

            {/* Student ID */}
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-900">
                {data.studentId}
              </h3>
              <p className="text-lg font-medium text-gray-700">{data.name}</p>
            </div>

            {/* Status Badge */}
            <Badge
              variant={data.status === 'active' ? 'success' : 'destructive'}
              className="px-3 py-1"
            >
              {data.status.charAt(0).toUpperCase() + data.status.slice(1)}
            </Badge>
          </div>

          {/* Course Information */}
          <div className="mt-6 space-y-3 rounded-lg bg-gray-50 p-4">
            <div>
              <p className="text-xs font-medium text-gray-500">Course</p>
              <p className="text-sm font-semibold text-gray-900">
                {data.course}
              </p>
              <p className="text-xs text-gray-600">{data.courseCode}</p>
            </div>

            <div className="flex justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">Level</p>
                <p className="text-sm font-semibold text-gray-900">
                  {data.level}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">Semester</p>
                <p className="text-sm font-semibold text-gray-900">
                  {data.semester}
                </p>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="mt-4 space-y-2">
            {data.email && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail className="h-4 w-4 text-blue-600" />
                <span className="truncate">{data.email}</span>
              </div>
            )}
            {data.phone && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone className="h-4 w-4 text-blue-600" />
                <span>{data.phone}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
