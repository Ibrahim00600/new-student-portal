'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { OutstandingBalanceCard } from '@/components/payment/outstanding-balance-card';
import { PaymentHistoryTable } from '@/components/payment/payment-history-table';
import { PaymentDetailsModal } from '@/components/payment/payment-details-modal';
import {
  usePaymentHistory,
  useOutstandingBalance,
  useExportPayments,
  usePrintReceipt,
} from '@/hooks/use-payment';
import {
  Wallet,
  Search,
  Filter,
  Download,
  FileText,
  Upload,
  RefreshCw,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';
import type { Payment, PaymentFilters, PaymentStatus, PaymentMethod } from '@/types/payment';

const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

/**
 * Payment History Page
 *
 * Main payment management page featuring:
 * - Outstanding balance card with payment progress
 * - Comprehensive payment history table
 * - Advanced filtering (semester, date range, status, method)
 * - Search functionality
 * - Export to PDF/CSV
 * - Print receipt functionality
 * - Responsive design
 * - Links to upload and rollover pages
 */
export default function PaymentHistoryPage() {
  // State for filters
  const [filters, setFilters] = React.useState<PaymentFilters>({
    page: 1,
    limit: 10,
  });

  // State for search query
  const [searchQuery, setSearchQuery] = React.useState('');

  // State for selected payment (for details modal)
  const [selectedPayment, setSelectedPayment] = React.useState<Payment | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  // Debounced search
  const searchTimeoutRef = React.useRef<NodeJS.Timeout>();
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setFilters((prev) => ({ ...prev, searchQuery: value, page: 1 }));
    }, 500);
  };

  // Fetch data
  const {
    data: paymentData,
    isLoading: isLoadingPayments,
    refetch: refetchPayments,
  } = usePaymentHistory(filters);

  const {
    data: balanceData,
    isLoading: isLoadingBalance,
    refetch: refetchBalance,
  } = useOutstandingBalance();

  const { exportPayments } = useExportPayments();
  const { printReceipt } = usePrintReceipt();

  // Handlers
  const handleViewDetails = (payment: Payment) => {
    setSelectedPayment(payment);
    setIsModalOpen(true);
  };

  const handlePrintReceipt = (paymentId: string) => {
    printReceipt(paymentId);
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const handleFilterChange = (key: keyof PaymentFilters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === 'all' ? undefined : value,
      page: 1,
    }));
  };

  const handleClearFilters = () => {
    setFilters({ page: 1, limit: 10 });
    setSearchQuery('');
  };

  const handleRefresh = () => {
    refetchPayments();
    refetchBalance();
  };

  const handleExport = (format: 'pdf' | 'csv') => {
    exportPayments(format, filters);
  };

  const handlePayNow = () => {
    // Navigate to payment upload page
    window.location.href = '/dashboard/payment/upload';
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="container mx-auto py-6 px-4 space-y-6"
    >
      {/* Breadcrumb */}
      <motion.div variants={itemVariants}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Payment History</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </motion.div>

      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Wallet className="h-8 w-8 text-primary" />
            Payment Management
          </h1>
          <p className="text-muted-foreground mt-2">
            View your payment history, outstanding balance, and manage your payments.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </motion.div>

      {/* Outstanding Balance Card */}
      <motion.div variants={itemVariants}>
        <OutstandingBalanceCard
          data={balanceData}
          isLoading={isLoadingBalance}
          onPayNow={handlePayNow}
        />
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href="/dashboard/payment/upload">
          <Card className="hover:shadow-md transition-shadow cursor-pointer group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-950 group-hover:scale-110 transition-transform">
                    <Upload className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Upload Payment Proof</h3>
                    <p className="text-sm text-muted-foreground">
                      Submit payment evidence for verification
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/payment/rollover">
          <Card className="hover:shadow-md transition-shadow cursor-pointer group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-950 group-hover:scale-110 transition-transform">
                    <RefreshCw className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Roll-Over Payment</h3>
                    <p className="text-sm text-muted-foreground">
                      Transfer payment to another semester
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </div>
            </CardContent>
          </Card>
        </Link>
      </motion.div>

      {/* Payment History Section */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Payment History</CardTitle>
                <CardDescription>
                  View all your payment transactions and download receipts
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleExport('csv')}>
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleExport('pdf')}>
                  <FileText className="h-4 w-4 mr-2" />
                  Export PDF
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filters and Search */}
            <div className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by reference number, description..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Filter Row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                {/* Semester Filter */}
                <div className="space-y-2">
                  <Label className="text-xs">Semester</Label>
                  <Select
                    value={filters.semester || 'all'}
                    onValueChange={(value) => handleFilterChange('semester', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Semesters" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Semesters</SelectItem>
                      <SelectItem value="1">Semester 1</SelectItem>
                      <SelectItem value="2">Semester 2</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Status Filter */}
                <div className="space-y-2">
                  <Label className="text-xs">Status</Label>
                  <Select
                    value={filters.status || 'all'}
                    onValueChange={(value) => handleFilterChange('status', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="Verified">Verified</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Payment Method Filter */}
                <div className="space-y-2">
                  <Label className="text-xs">Payment Method</Label>
                  <Select
                    value={filters.method || 'all'}
                    onValueChange={(value) => handleFilterChange('method', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Methods" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Methods</SelectItem>
                      <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                      <SelectItem value="Card">Card</SelectItem>
                      <SelectItem value="Online">Online</SelectItem>
                      <SelectItem value="Cash">Cash</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Clear Filters */}
                <div className="flex items-end">
                  <Button
                    variant="outline"
                    onClick={handleClearFilters}
                    className="w-full"
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Clear Filters
                  </Button>
                </div>
              </div>
            </div>

            {/* Payment History Table */}
            <PaymentHistoryTable
              payments={paymentData?.payments || []}
              isLoading={isLoadingPayments}
              onViewDetails={handleViewDetails}
              onPrintReceipt={handlePrintReceipt}
              currentPage={paymentData?.page || 1}
              totalPages={paymentData?.totalPages || 1}
              onPageChange={handlePageChange}
            />
          </CardContent>
        </Card>
      </motion.div>

      {/* Payment Details Modal */}
      <PaymentDetailsModal
        payment={selectedPayment}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedPayment(null);
        }}
      />
    </motion.div>
  );
}
