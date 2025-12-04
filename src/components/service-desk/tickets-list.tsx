'use client';

import { motion } from 'framer-motion';
import { Eye, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import Link from 'next/link';
import type { ServiceTicket } from '@/types/portals';

interface TicketsListProps {
  tickets: ServiceTicket[];
  isLoading?: boolean;
}

const statusConfig = {
  Open: {
    icon: AlertCircle,
    color: 'bg-blue-500',
    textColor: 'text-blue-700 dark:text-blue-400',
  },
  'In Progress': {
    icon: Clock,
    color: 'bg-warning-500',
    textColor: 'text-warning-700 dark:text-warning-400',
  },
  Resolved: {
    icon: CheckCircle2,
    color: 'bg-success-500',
    textColor: 'text-success-700 dark:text-success-400',
  },
  Closed: {
    icon: XCircle,
    color: 'bg-muted',
    textColor: 'text-muted-foreground',
  },
};

const priorityConfig = {
  Low: 'bg-blue-500',
  Medium: 'bg-warning-500',
  High: 'bg-orange-500',
  Urgent: 'bg-destructive',
};

export function TicketsList({ tickets, isLoading = false }: TicketsListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-4">
            <AlertCircle className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No Tickets Found</h3>
          <p className="text-sm text-muted-foreground text-center max-w-md">
            You haven&apos;t submitted any support tickets yet. When you do, they will appear here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* Desktop Table View */}
      <div className="hidden md:block border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticket #</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.map((ticket, index) => {
              const StatusIcon = statusConfig[ticket.status].icon;
              return (
                <motion.tr
                  key={ticket.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-muted/50 transition-colors"
                >
                  <TableCell className="font-mono text-sm">{ticket.ticketNumber}</TableCell>
                  <TableCell className="max-w-xs">
                    <p className="font-medium truncate">{ticket.title}</p>
                    <p className="text-xs text-muted-foreground">{ticket.complaintType}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {ticket.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={cn(
                        'text-xs',
                        priorityConfig[ticket.priority]
                      )}
                    >
                      {ticket.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn(
                        'gap-1',
                        statusConfig[ticket.status].textColor
                      )}
                    >
                      <StatusIcon className="h-3 w-3" />
                      {ticket.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {format(new Date(ticket.createdAt), 'MMM dd, yyyy')}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {format(new Date(ticket.updatedAt), 'MMM dd')}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/dashboard/portals/service-desk/tickets/${ticket.id}`}
                    >
                      <Button variant="ghost" size="sm" className="gap-1">
                        <Eye className="h-4 w-4" />
                        View
                      </Button>
                    </Link>
                  </TableCell>
                </motion.tr>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {tickets.map((ticket, index) => {
          const StatusIcon = statusConfig[ticket.status].icon;
          return (
            <motion.div
              key={ticket.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-xs text-muted-foreground mb-1">
                        {ticket.ticketNumber}
                      </p>
                      <h3 className="font-semibold truncate">{ticket.title}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {ticket.complaintType}
                      </p>
                    </div>
                    <Badge
                      className={cn(
                        'text-xs flex-shrink-0',
                        priorityConfig[ticket.priority]
                      )}
                    >
                      {ticket.priority}
                    </Badge>
                  </div>

                  {/* Details */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">
                      {ticket.category}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={cn(
                        'gap-1 text-xs',
                        statusConfig[ticket.status].textColor
                      )}
                    >
                      <StatusIcon className="h-3 w-3" />
                      {ticket.status}
                    </Badge>
                  </div>

                  {/* Dates */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                    <span>
                      Created: {format(new Date(ticket.createdAt), 'MMM dd, yyyy')}
                    </span>
                    <span>Updated: {format(new Date(ticket.updatedAt), 'MMM dd')}</span>
                  </div>

                  {/* Action */}
                  <Link
                    href={`/dashboard/portals/service-desk/tickets/${ticket.id}`}
                    className="block"
                  >
                    <Button variant="outline" className="w-full gap-2" size="sm">
                      <Eye className="h-4 w-4" />
                      View Details
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </>
  );
}
