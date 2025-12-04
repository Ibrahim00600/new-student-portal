'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Plus, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TicketsList } from '@/components/service-desk/tickets-list';
import { useTickets } from '@/hooks/use-service-desk';
import { useRouter } from 'next/navigation';
import { useDebounce } from '@/hooks/use-debounce';
import type { TicketFilters } from '@/types/portals';

export default function MyTicketsPage() {
  const router = useRouter();
  const [filters, setFilters] = useState<TicketFilters>({
    status: 'All',
    priority: 'All',
    search: '',
  });

  // Debounce search to avoid too many API calls
  const debouncedSearch = useDebounce(filters.search, 500);

  // Fetch tickets with filters
  const { data: tickets, isLoading } = useTickets({
    ...filters,
    search: debouncedSearch,
  });

  const handleFilterChange = (field: keyof TicketFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  // Calculate statistics
  const stats = tickets
    ? {
        total: tickets.length,
        open: tickets.filter((t) => t.status === 'Open').length,
        inProgress: tickets.filter((t) => t.status === 'In Progress').length,
        resolved: tickets.filter((t) => t.status === 'Resolved').length,
        closed: tickets.filter((t) => t.status === 'Closed').length,
      }
    : { total: 0, open: 0, inProgress: 0, resolved: 0, closed: 0 };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Tickets</h1>
          <p className="text-muted-foreground mt-2">
            View and manage your support tickets
          </p>
        </div>
        <Button
          className="gap-2"
          onClick={() => router.push('/dashboard/portals/service-desk/submit')}
        >
          <Plus className="h-4 w-4" />
          New Ticket
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground mt-1">Total</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-500">{stats.open}</p>
                <p className="text-xs text-muted-foreground mt-1">Open</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-warning-500">{stats.inProgress}</p>
                <p className="text-xs text-muted-foreground mt-1">In Progress</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-success-500">{stats.resolved}</p>
                <p className="text-xs text-muted-foreground mt-1">Resolved</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-muted-foreground">{stats.closed}</p>
                <p className="text-xs text-muted-foreground mt-1">Closed</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <CardTitle className="text-base">Filter Tickets</CardTitle>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tickets..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Status Filter */}
            <Select
              value={filters.status}
              onValueChange={(val) =>
                handleFilterChange(
                  'status',
                  val as 'All' | 'Open' | 'In Progress' | 'Resolved' | 'Closed'
                )
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Status</SelectItem>
                <SelectItem value="Open">Open</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Resolved">Resolved</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
              </SelectContent>
            </Select>

            {/* Priority Filter */}
            <Select
              value={filters.priority}
              onValueChange={(val) =>
                handleFilterChange('priority', val as 'All' | 'Low' | 'Medium' | 'High' | 'Urgent')
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Priority</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tickets List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <TicketsList tickets={tickets || []} isLoading={isLoading} />
      </motion.div>
    </div>
  );
}
