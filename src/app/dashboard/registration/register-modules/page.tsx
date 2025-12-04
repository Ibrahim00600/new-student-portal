'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Search, Filter, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { Module } from '@/types/registration';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ModuleCard } from '@/components/registration/module-card';
import { CreditLoadIndicator } from '@/components/registration/credit-load-indicator';
import { ConflictWarning } from '@/components/registration/conflict-warning';
import { RegistrationPeriodBanner } from '@/components/registration/registration-period-banner';
import { useRegistrationSettings } from '@/hooks/use-registration-settings';
import { useCreditCalculator } from '@/hooks/use-credit-calculator';
import { useConflictDetection } from '@/hooks/use-conflict-detection';
import { calculateTotalCredits, formatRegistrationPeriod } from '@/lib/registration-utils';

export default function RegisterModulesPage() {
  const { user } = useAuthStore();
  const [freshModules, setFreshModules] = useState<Module[]>([]);
  const [carryOverModules, setCarryOverModules] = useState<Module[]>([]);
  const [freshSearch, setFreshSearch] = useState('');
  const [carryOverSearch, setCarryOverSearch] = useState('');
  const [freshTypeFilter, setFreshTypeFilter] = useState<'All' | 'Core' | 'Elective'>('All');
  const [carryOverTypeFilter, setCarryOverTypeFilter] = useState<'All' | 'Core' | 'Elective'>('All');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('fresh');

  // Fetch registration metadata
  const { data: metadata, isLoading } = useQuery({
    queryKey: ['registration-meta', user?.StudentID],
    queryFn: async () => {
      const response = await fetch(`/api/registration/meta`);
      if (!response.ok) throw new Error('Failed to fetch registration data');
      return response.json();
    },
  });

  // Fetch registration settings
  const { data: settings } = useRegistrationSettings();

  // All selected modules
  const allSelectedModules = useMemo(
    () => [...freshModules, ...carryOverModules],
    [freshModules, carryOverModules]
  );

  // Credit calculations
  const freshCredits = calculateTotalCredits(freshModules);
  const carryOverCredits = calculateTotalCredits(carryOverModules);
  const totalCredits = freshCredits + carryOverCredits;

  const { creditLoadStatus, isValid } = useCreditCalculator({
    selectedModules: allSelectedModules,
    minCredits: settings?.minCredits || 12,
    maxCredits: settings?.spilloverMaxCredits || 24,
  });

  // Conflict detection
  const { conflicts, hasConflicts, getModuleConflicts } = useConflictDetection({
    selectedModules: allSelectedModules,
    timetable: metadata?.timetable || [],
  });

  // Registration period
  const registrationPeriod = useMemo(() => {
    if (!settings) return null;
    return formatRegistrationPeriod(
      'Module Registration',
      settings.registrationStart,
      settings.registrationEnd
    );
  }, [settings]);

  // Filter modules
  const filterModules = (modules: Module[], search: string, typeFilter: string) => {
    return modules.filter((module) => {
      const matchesSearch =
        module.code.toLowerCase().includes(search.toLowerCase()) ||
        module.name.toLowerCase().includes(search.toLowerCase()) ||
        module.lecturer.toLowerCase().includes(search.toLowerCase());

      const matchesType = typeFilter === 'All' || module.type === typeFilter;

      return matchesSearch && matchesType;
    });
  };

  const filteredFreshModules = useMemo(
    () => filterModules(metadata?.freshModules || [], freshSearch, freshTypeFilter),
    [metadata?.freshModules, freshSearch, freshTypeFilter]
  );

  const filteredCarryOverModules = useMemo(
    () => filterModules(metadata?.carryOverModules || [], carryOverSearch, carryOverTypeFilter),
    [metadata?.carryOverModules, carryOverSearch, carryOverTypeFilter]
  );

  // Submit registration mutation
  const registerMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/registration/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: user?.StudentID,
          semester: metadata?.currentSemester,
          freshModules: freshModules.map((m) => m.code),
          carryOverModules: carryOverModules.map((m) => m.code),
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
    },
    onError: (error: Error) => {
      toast.error('Registration Failed', {
        description: error.message,
      });
    },
  });

  const handleAddModule = (module: Module, type: 'fresh' | 'carryover') => {
    const targetList = type === 'fresh' ? freshModules : carryOverModules;
    const setTargetList = type === 'fresh' ? setFreshModules : setCarryOverModules;

    if (allSelectedModules.some((m) => m.code === module.code)) {
      toast.error('Module already selected');
      return;
    }

    if (totalCredits + module.credits > (settings?.spilloverMaxCredits || 24)) {
      toast.error('Cannot add module', {
        description: 'Adding this module would exceed the maximum credit load.',
      });
      return;
    }

    setTargetList([...targetList, module]);
    toast.success(`${module.code} added to ${type === 'fresh' ? 'Fresh' : 'Carry-Over'} modules`);
  };

  const handleRemoveModule = (moduleCode: string, type: 'fresh' | 'carryover') => {
    if (type === 'fresh') {
      setFreshModules(freshModules.filter((m) => m.code !== moduleCode));
    } else {
      setCarryOverModules(carryOverModules.filter((m) => m.code !== moduleCode));
    }
    toast.info('Module removed');
  };

  const handleSubmit = () => {
    if (!metadata?.isFinanciallyCleared) {
      toast.error('Financial Clearance Required', {
        description: 'You must be financially cleared before registering.',
      });
      return;
    }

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

    if (allSelectedModules.length === 0) {
      toast.error('No modules selected', {
        description: 'Please select at least one module.',
      });
      return;
    }

    setShowConfirmDialog(true);
  };

  const canSubmit =
    isValid &&
    !hasConflicts &&
    allSelectedModules.length > 0 &&
    metadata?.isFinanciallyCleared &&
    registrationPeriod?.status === 'Open';

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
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
            <BreadcrumbPage>Module Registration</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Module Registration
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Register for fresh modules and carry-over modules
        </p>
      </motion.div>

      {/* Registration Period Banner */}
      {registrationPeriod && (
        <RegistrationPeriodBanner period={registrationPeriod} />
      )}

      {/* Financial Clearance Warning */}
      {!metadata?.isFinanciallyCleared && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-yellow-300 dark:border-yellow-700 bg-yellow-50 dark:bg-yellow-950/20">
            <CardContent className="flex items-start gap-3 pt-6">
              <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-yellow-900 dark:text-yellow-100">
                  Financial Clearance Required
                </h3>
                <p className="text-sm text-yellow-800 dark:text-yellow-200 mt-1">
                  You must be financially cleared before you can register for modules. Please contact the finance office.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Carry-Over Warning */}
      {metadata?.hasCarryOverModules && carryOverModules.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-950/20">
            <CardContent className="flex items-start gap-3 pt-6">
              <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-orange-900 dark:text-orange-100">
                  Carry-Over Modules Required
                </h3>
                <p className="text-sm text-orange-800 dark:text-orange-200 mt-1">
                  You have carry-over modules running this semester. You must register ALL carry-over modules before registering fresh modules.
                  Please switch to the "Carry-Over Modules" tab and select all modules.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Conflict Warning */}
      {hasConflicts && (
        <ConflictWarning conflicts={conflicts} />
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Module Tabs */}
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="fresh" className="flex items-center gap-2">
                Fresh Modules
                {freshModules.length > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {freshModules.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="carryover" className="flex items-center gap-2">
                Carry-Over Modules
                {carryOverModules.length > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {carryOverModules.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            {/* Fresh Modules Tab */}
            <TabsContent value="fresh" className="space-y-4 mt-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search fresh modules..."
                        value={freshSearch}
                        onChange={(e) => setFreshSearch(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select value={freshTypeFilter} onValueChange={(value: any) => setFreshTypeFilter(value)}>
                      <SelectTrigger className="w-full sm:w-[180px]">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Types</SelectItem>
                        <SelectItem value="Core">Core</SelectItem>
                        <SelectItem value="Elective">Elective</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-4">
                {filteredFreshModules.length === 0 ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <p className="text-sm text-muted-foreground">No fresh modules found</p>
                    </CardContent>
                  </Card>
                ) : (
                  filteredFreshModules.map((module) => {
                    const isSelected = freshModules.some((m) => m.code === module.code);
                    const moduleConflicts = getModuleConflicts(module.code);
                    const hasConflict = moduleConflicts.length > 0;

                    return (
                      <ModuleCard
                        key={module.code}
                        module={module}
                        onAdd={() => handleAddModule(module, 'fresh')}
                        onRemove={() => handleRemoveModule(module.code, 'fresh')}
                        isSelected={isSelected}
                        isConflict={hasConflict}
                        conflictDetails={hasConflict ? moduleConflicts[0].details : undefined}
                      />
                    );
                  })
                )}
              </div>
            </TabsContent>

            {/* Carry-Over Modules Tab */}
            <TabsContent value="carryover" className="space-y-4 mt-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search carry-over modules..."
                        value={carryOverSearch}
                        onChange={(e) => setCarryOverSearch(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select value={carryOverTypeFilter} onValueChange={(value: any) => setCarryOverTypeFilter(value)}>
                      <SelectTrigger className="w-full sm:w-[180px]">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Types</SelectItem>
                        <SelectItem value="Core">Core</SelectItem>
                        <SelectItem value="Elective">Elective</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-4">
                {filteredCarryOverModules.length === 0 ? (
                  <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                      <CheckCircle className="h-12 w-12 text-green-500 mb-3" />
                      <p className="text-sm text-muted-foreground">No carry-over modules</p>
                      <p className="text-xs text-muted-foreground mt-1">Great! You have no modules to repeat.</p>
                    </CardContent>
                  </Card>
                ) : (
                  filteredCarryOverModules.map((module) => {
                    const isSelected = carryOverModules.some((m) => m.code === module.code);
                    const moduleConflicts = getModuleConflicts(module.code);
                    const hasConflict = moduleConflicts.length > 0;

                    return (
                      <ModuleCard
                        key={module.code}
                        module={module}
                        onAdd={() => handleAddModule(module, 'carryover')}
                        onRemove={() => handleRemoveModule(module.code, 'carryover')}
                        isSelected={isSelected}
                        isConflict={hasConflict}
                        conflictDetails={hasConflict ? moduleConflicts[0].details : undefined}
                      />
                    );
                  })
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right: Summary Panel */}
        <div className="space-y-4">
          {/* Credit Load Indicator */}
          {settings && (
            <CreditLoadIndicator status={creditLoadStatus} />
          )}

          {/* Selected Modules Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Registration Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Fresh Modules */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Fresh Modules
                  </h4>
                  <Badge variant="outline">{freshModules.length}</Badge>
                </div>
                {freshModules.length > 0 ? (
                  <div className="space-y-1">
                    {freshModules.map((module) => (
                      <div key={module.code} className="flex justify-between items-center text-sm py-1">
                        <span className="text-gray-700 dark:text-gray-300">{module.code}</span>
                        <span className="text-gray-500 dark:text-gray-400">{module.credits}cr</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">No modules selected</p>
                )}
                <div className="flex justify-between items-center pt-2 mt-2 border-t border-gray-200 dark:border-gray-800">
                  <span className="text-sm font-medium">Subtotal</span>
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{freshCredits}cr</span>
                </div>
              </div>

              {/* Carry-Over Modules */}
              <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Carry-Over Modules
                  </h4>
                  <Badge variant="outline">{carryOverModules.length}</Badge>
                </div>
                {carryOverModules.length > 0 ? (
                  <div className="space-y-1">
                    {carryOverModules.map((module) => (
                      <div key={module.code} className="flex justify-between items-center text-sm py-1">
                        <span className="text-gray-700 dark:text-gray-300">{module.code}</span>
                        <span className="text-gray-500 dark:text-gray-400">{module.credits}cr</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">No modules selected</p>
                )}
                <div className="flex justify-between items-center pt-2 mt-2 border-t border-gray-200 dark:border-gray-800">
                  <span className="text-sm font-medium">Subtotal</span>
                  <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{carryOverCredits}cr</span>
                </div>
              </div>

              {/* Total */}
              <div className="pt-4 border-t-2 border-gray-300 dark:border-gray-700">
                <div className="flex justify-between items-center">
                  <span className="text-base font-semibold">Total Credit Load</span>
                  <span className="text-xl font-bold text-blue-600 dark:text-blue-400">{totalCredits}cr</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full"
            size="lg"
          >
            <CheckCircle className="mr-2 h-5 w-5" />
            {registrationPeriod?.status !== 'Open' ? 'Registration Closed' : 'Submit Registration'}
          </Button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Confirm Registration</DialogTitle>
            <DialogDescription>
              Please review your module selection before submitting.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Fresh Modules ({freshModules.length})</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {freshModules.map((module) => (
                  <div key={module.code} className="flex justify-between items-center p-2 bg-blue-50 dark:bg-blue-950/20 rounded">
                    <div>
                      <p className="font-semibold text-sm">{module.code}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{module.name}</p>
                    </div>
                    <span className="text-sm font-medium">{module.credits}cr</span>
                  </div>
                ))}
              </div>
            </div>

            {carryOverModules.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">Carry-Over Modules ({carryOverModules.length})</h4>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {carryOverModules.map((module) => (
                    <div key={module.code} className="flex justify-between items-center p-2 bg-yellow-50 dark:bg-yellow-950/20 rounded">
                      <div>
                        <p className="font-semibold text-sm">{module.code}</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">{module.name}</p>
                      </div>
                      <span className="text-sm font-medium">{module.credits}cr</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total Credit Load</span>
                <span className="text-blue-600 dark:text-blue-400">{totalCredits} credits</span>
              </div>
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
