'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Calendar, FileText } from 'lucide-react';
import { RegistrationComplaint } from '@/types/registration';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, getStatusColor } from '@/lib/registration-utils';
import { cn } from '@/lib/utils';

interface ComplaintTableProps {
  complaints: RegistrationComplaint[];
  onViewDetails: (complaint: RegistrationComplaint) => void;
  className?: string;
}

export function ComplaintTable({
  complaints,
  onViewDetails,
  className,
}: ComplaintTableProps) {
  const [sortField, setSortField] = useState<'submissionDate' | 'status'>('submissionDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const handleSort = (field: 'submissionDate' | 'status') => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedComplaints = [...complaints].sort((a, b) => {
    let comparison = 0;

    if (sortField === 'submissionDate') {
      comparison =
        new Date(a.submissionDate).getTime() - new Date(b.submissionDate).getTime();
    } else if (sortField === 'status') {
      comparison = a.status.localeCompare(b.status);
    }

    return sortDirection === 'asc' ? comparison : -comparison;
  });

  if (complaints.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <FileText className="h-12 w-12 text-gray-400 mb-3" />
        <p className="text-sm text-muted-foreground">No complaints found</p>
      </div>
    );
  }

  return (
    <div className={cn('rounded-lg border border-gray-200 dark:border-gray-800', className)}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[120px]">ID</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Module</TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSort('submissionDate')}
                className="h-auto p-0 hover:bg-transparent"
              >
                <div className="flex items-center gap-1">
                  Date
                  {sortField === 'submissionDate' && (
                    <span className="text-xs">
                      {sortDirection === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </div>
              </Button>
            </TableHead>
            <TableHead>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSort('status')}
                className="h-auto p-0 hover:bg-transparent"
              >
                <div className="flex items-center gap-1">
                  Status
                  {sortField === 'status' && (
                    <span className="text-xs">
                      {sortDirection === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </div>
              </Button>
            </TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedComplaints.map((complaint, index) => (
            <motion.tr
              key={complaint.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => onViewDetails(complaint)}
            >
              <TableCell className="font-mono text-xs">
                #{complaint.id.slice(0, 8)}
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{complaint.type}</span>
                </div>
              </TableCell>
              <TableCell>
                {complaint.moduleCode ? (
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{complaint.moduleCode}</span>
                    <span className="text-xs text-muted-foreground">
                      {complaint.moduleName}
                    </span>
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">N/A</span>
                )}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  {formatDate(complaint.submissionDate)}
                </div>
              </TableCell>
              <TableCell>
                <Badge className={getStatusColor(complaint.status)}>
                  {complaint.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewDetails(complaint);
                  }}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  View
                </Button>
              </TableCell>
            </motion.tr>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
