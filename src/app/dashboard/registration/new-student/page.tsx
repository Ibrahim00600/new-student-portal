'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Search, Filter, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Module, StudentRegistrationInfo } from '@/types/registration';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ModuleCard } from '@/components/registration/module-card';
import { ModuleSelectionPanel } from '@/components/registration/module-selection-panel';
import { CreditLoadIndicator } from '@/components/registration/credit-load-indicator';
import { ConflictWarning } from '@/components/registration/conflict-warning';
import { useRegistrationSettings } from '@/hooks/use-registration-settings';
import { useCreditCalculator } from '@/hooks/use-credit-calculator';
import { useConflictDetection } from '@/hooks/use-conflict-detection';
import { useModuleSearch } from '@/hooks/use-module-search';

export default function NewStudentRegistrationPage() {
  const { user } = useAuthStore();
  const [selectedModules, setSelectedModules] = useState<Module[]>([]);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // Fetch student info
  const { data: studentInfo, isLoading: loadingStudentInfo } = useQuery<StudentRegistrationInfo>({
    queryKey: ['student-registration-info', user?.StudentID],
    queryFn: async () => {
      const response = await fetch(`/api/registration/new-student/info`);
      if (!response.ok) throw new Error('Failed to fetch student info');
      return response.json();
    },
  });

  // Fetch available modules
  const { data: availableModules = [], isLoading: loadingModules } = useQuery<Module[]>({
    queryKey: ['available-modules', user?.StudentID],
    queryFn: async () => {
      const response = await fetch(`/api/registration/new-student/modules`);
      if (!response.ok) throw new Error('Failed to fetch modules');
      return response.json();
    },
  });

  // Fetch registration settings
  const { data: settings } = useRegistrationSettings();

  // Fetch timetable (for conflict detection)
  const { data: timetable = [] } = useQuery({
    queryKey: ['timetable'],
    queryFn: async () => {
      const response = await fetch(`/api/registration/timetable`);
      if (!response.ok) throw new Error('Failed to fetch timetable');
      return response.json();
    },
  });

  // Module search
  const { filteredModules, setSearchQuery, selectedType, setSelectedType } = useModuleSearch({
    modules: availableModules,
  });

  // Credit calculator
  const { totalCredits, creditLoadStatus, isValid } = useCreditCalculator({
    selectedModules,
    minCredits: settings?.minCredits || 12,
    maxCredits: settings?.maxCredits || 18,
  });

  // Conflict detection
  const { conflicts, hasConflicts, getModuleConflicts } = useConflictDetection({
    selectedModules,
    timetable,
  });

  // Submit registration mutation
  const registerMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/registration/new-student/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: user?.StudentID,
          semester: studentInfo?.semester,
          modules: selectedModules.map((m) => m.code),
          totalCredits,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Registration failed');
      }

      return response.json();
    },
    onSuccess: () => {
      toast.success('Registration Successful!', {
        description: 'Your modules have been registered successfully.',
      });
      setShowConfirmDialog(false);
      // Optionally redirect to summary page
    },
    onError: (error: Error) => {
      toast.error('Registration Failed', {
        description: error.message,
      });
    },
  });

  const handleAddModule = (module: Module) => {
    if (selectedModules.some((m) => m.code === module.code)) {
      toast.error('Module already selected');
      return;
    }

    if (totalCredits + module.credits > (settings?.maxCredits || 18)) {
      toast.error('Cannot add module', {
        description: 'Adding this module would exceed the maximum credit load.',
      });
      return;
    }

    setSelectedModules([...selectedModules, module]);
    toast.success(`${module.code} added`);
  };

  const handleRemoveModule = (moduleCode: string) => {
    setSelectedModules(selectedModules.filter((m) => m.code !== moduleCode));
    toast.info('Module removed');
  };

  const handleSubmit = () => {
    if (!isValid) {
      toast.error('Invalid credit load', {
        description: creditLoadStatus.message,
      });
      return;
    }

    if (hasConflicts) {
      toast.error('Timetable conflicts detected', {
        description: 'Please resolve conflicts before submitting.',
      });
      return;
    }

    setShowConfirmDialog(true);
  };

  const canSubmit = isValid && !hasConflicts && selectedModules.length > 0;

  if (loadingStudentInfo || loadingModules) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 w-full" />
            ))}
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Breadcrumbs */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/registration">Registration</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>New Student Registration</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          New Student Registration
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Register for your first semester modules
        </p>
      </motion.div>

      {/* Student Info Card */}
      {studentInfo && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Student Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Student ID</p>
                  <p className="font-semibold">{studentInfo.studentId}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Name</p>
                  <p className="font-semibold">
                    {studentInfo.firstName} {studentInfo.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Course</p>
                  <p className="font-semibold">{studentInfo.course}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Level</p>
                  <p className="font-semibold">{studentInfo.level}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Conflict Warning */}
      {hasConflicts && (
        <ConflictWarning conflicts={conflicts} className="animate-in fade-in slide-in-from-top-4" />
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Available Modules */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search and Filter */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search by code, name, or lecturer..."
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedType} onValueChange={(value: any) => setSelectedType(value)}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Types</SelectItem>
                    <SelectItem value="Core">Core Modules</SelectItem>
                    <SelectItem value="Elective">Elective Modules</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Available Modules List */}
          <div className="space-y-4">
            {filteredModules.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <p className="text-sm text-muted-foreground">No modules found</p>
                </CardContent>
              </Card>
            ) : (
              filteredModules.map((module) => {
                const isSelected = selectedModules.some((m) => m.code === module.code);
                const moduleConflicts = getModuleConflicts(module.code);
                const hasConflict = moduleConflicts.length > 0;

                return (
                  <ModuleCard
                    key={module.code}
                    module={module}
                    onAdd={() => handleAddModule(module)}
                    isSelected={isSelected}
                    isConflict={hasConflict}
                    conflictDetails={
                      hasConflict ? moduleConflicts[0].details : undefined
                    }
                  />
                );
              })
            )}
          </div>
        </div>

        {/* Right: Selection Panel */}
        <div className="space-y-4">
          {/* Credit Load Indicator */}
          {settings && (
            <CreditLoadIndicator status={creditLoadStatus} />
          )}

          {/* Selected Modules Panel */}
          <ModuleSelectionPanel
            selectedModules={selectedModules}
            onRemove={handleRemoveModule}
            totalCredits={totalCredits}
          />

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full"
            size="lg"
          >
            <CheckCircle className="mr-2 h-5 w-5" />
            Submit Registration
          </Button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Registration</DialogTitle>
            <DialogDescription>
              You are about to register {selectedModules.length} module{selectedModules.length !== 1 ? 's' : ''} with a total of {totalCredits} credits.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {selectedModules.map((module) => (
                <div key={module.code} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-900 rounded">
                  <div>
                    <p className="font-semibold text-sm">{module.code}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{module.name}</p>
                  </div>
                  <span className="text-sm font-medium">{module.credits}cr</span>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Cancel
            </Button>
            <Button onClick={() => registerMutation.mutate()} disabled={registerMutation.isPending}>
              {registerMutation.isPending ? 'Submitting...' : 'Confirm & Submit'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
