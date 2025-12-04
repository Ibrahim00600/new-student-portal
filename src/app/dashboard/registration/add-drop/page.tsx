'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, History, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Module, AddDropAction } from '@/types/registration';
import { useAuthStore } from '@/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Badge } from '@/components/ui/badge';
import { ModuleCard } from '@/components/registration/module-card';
import { CreditLoadIndicator } from '@/components/registration/credit-load-indicator';
import { RegistrationPeriodBanner } from '@/components/registration/registration-period-banner';
import { useRegistrationSettings } from '@/hooks/use-registration-settings';
import { calculateTotalCredits, formatDateTime, getStatusColor, formatRegistrationPeriod } from '@/lib/registration-utils';

export default function AddDropModulesPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('available');

  // Fetch add/drop data
  const { data, isLoading } = useQuery({
    queryKey: ['add-drop-data', user?.StudentID],
    queryFn: async () => {
      const response = await fetch(`/api/registration/add-drop/data`);
      if (!response.ok) throw new Error('Failed to fetch data');
      return response.json();
    },
  });

  const { data: settings } = useRegistrationSettings();

  // Add/Drop period
  const addDropPeriod = settings ? formatRegistrationPeriod(
    'Add/Drop Period',
    settings.addDropStart,
    settings.addDropEnd
  ) : null;

  // Calculate current credits
  const currentCredits = calculateTotalCredits(data?.registeredModules || []);
  const minCredits = settings?.minCredits || 12;
  const maxCredits = settings?.maxCredits || 18;

  // Add module mutation
  const addModuleMutation = useMutation({
    mutationFn: async (moduleCode: string) => {
      const response = await fetch('/api/registration/add-drop/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: user?.StudentID,
          moduleCode,
          semester: data?.currentSemester,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to add module');
      }

      return response.json();
    },
    onSuccess: (_, moduleCode) => {
      queryClient.invalidateQueries({ queryKey: ['add-drop-data'] });
      toast.success('Module Added', {
        description: `${moduleCode} has been added successfully.`,
      });
    },
    onError: (error: Error) => {
      toast.error('Failed to Add Module', {
        description: error.message,
      });
    },
  });

  // Drop module mutation
  const dropModuleMutation = useMutation({
    mutationFn: async ({ moduleCode, registrationId }: { moduleCode: string; registrationId: string }) => {
      const response = await fetch('/api/registration/add-drop/drop', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: user?.StudentID,
          moduleCode,
          registrationId,
          semester: data?.currentSemester,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to drop module');
      }

      return response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['add-drop-data'] });
      toast.success('Module Dropped', {
        description: `${variables.moduleCode} has been dropped successfully.`,
      });
    },
    onError: (error: Error) => {
      toast.error('Failed to Drop Module', {
        description: error.message,
      });
    },
  });

  const handleAddModule = (module: Module) => {
    if (currentCredits + module.credits > maxCredits) {
      toast.error('Cannot Add Module', {
        description: `Adding this module would exceed the maximum credit load of ${maxCredits}.`,
      });
      return;
    }

    addModuleMutation.mutate(module.code);
  };

  const handleDropModule = (module: any) => {
    if (currentCredits - module.credits < minCredits) {
      toast.error('Cannot Drop Module', {
        description: `Dropping this module would bring your credit load below the minimum of ${minCredits}.`,
      });
      return;
    }

    dropModuleMutation.mutate({
      moduleCode: module.code,
      registrationId: module.registrationId,
    });
  };

  const creditLoadStatus = {
    current: currentCredits,
    minimum: minCredits,
    maximum: maxCredits,
    isValid: currentCredits >= minCredits && currentCredits <= maxCredits,
    status: (currentCredits < minCredits ? 'Below Minimum' : currentCredits > maxCredits ? 'Above Maximum' : 'Valid') as 'Below Minimum' | 'Valid' | 'Above Maximum',
    message: `Current credit load: ${currentCredits}/${maxCredits}`,
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const canAddDrop = addDropPeriod?.status === 'Open';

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
            <BreadcrumbPage>Add/Drop Modules</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Page Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Add/Drop Modules
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Modify your module registration during the add/drop period
        </p>
      </motion.div>

      {/* Add/Drop Period Banner */}
      {addDropPeriod && (
        <RegistrationPeriodBanner period={addDropPeriod} />
      )}

      {/* Closed Period Warning */}
      {!canAddDrop && (
        <Card className="border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-950/20">
          <CardContent className="flex items-start gap-3 pt-6">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 dark:text-red-100">
                Add/Drop Period Closed
              </h3>
              <p className="text-sm text-red-800 dark:text-red-200 mt-1">
                The add/drop period is currently closed. You cannot make changes to your registration at this time.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Tabs */}
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="available">
                Available
                <Badge variant="secondary" className="ml-2">
                  {data?.availableModules?.length || 0}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="registered">
                Registered
                <Badge variant="secondary" className="ml-2">
                  {data?.registeredModules?.length || 0}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="history">
                History
                <Badge variant="secondary" className="ml-2">
                  {data?.changeHistory?.length || 0}
                </Badge>
              </TabsTrigger>
            </TabsList>

            {/* Available Modules */}
            <TabsContent value="available" className="space-y-4 mt-6">
              {data?.availableModules?.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <p className="text-sm text-muted-foreground">No available modules</p>
                  </CardContent>
                </Card>
              ) : (
                data?.availableModules?.map((module: Module) => (
                  <ModuleCard
                    key={module.code}
                    module={module}
                    onAdd={() => handleAddModule(module)}
                    disabled={!canAddDrop || addModuleMutation.isPending}
                  />
                ))
              )}
            </TabsContent>

            {/* Registered Modules */}
            <TabsContent value="registered" className="space-y-4 mt-6">
              {data?.registeredModules?.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <p className="text-sm text-muted-foreground">No registered modules</p>
                  </CardContent>
                </Card>
              ) : (
                data?.registeredModules?.map((module: any) => (
                  <Card key={module.code}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                              {module.code}
                            </h3>
                            <Badge variant={module.type === 'Core' ? 'default' : 'secondary'}>
                              {module.type}
                            </Badge>
                            <Badge className={getStatusColor(module.status)}>
                              {module.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {module.name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                            {module.lecturer} • {module.credits} Credits
                          </p>
                        </div>
                        <Button
                          onClick={() => handleDropModule(module)}
                          disabled={!canAddDrop || dropModuleMutation.isPending}
                          variant="destructive"
                          size="sm"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Drop
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            {/* Change History */}
            <TabsContent value="history" className="space-y-4 mt-6">
              {data?.changeHistory?.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <History className="h-12 w-12 text-gray-400 mb-3" />
                    <p className="text-sm text-muted-foreground">No change history</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {data?.changeHistory?.map((action: AddDropAction) => (
                    <Card key={action.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            {action.action === 'Add' ? (
                              <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                <Plus className="h-4 w-4 text-green-600 dark:text-green-400" />
                              </div>
                            ) : (
                              <div className="h-8 w-8 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                                <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                              </div>
                            )}
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-semibold text-sm">
                                  {action.action === 'Add' ? 'Added' : 'Dropped'} {action.moduleCode}
                                </p>
                                <Badge className={getStatusColor(action.status)}>
                                  {action.status}
                                </Badge>
                              </div>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                {action.moduleName}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                {formatDateTime(action.timestamp)}
                              </p>
                            </div>
                          </div>
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            {action.credits}cr
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Right: Summary */}
        <div className="space-y-4">
          <CreditLoadIndicator status={creditLoadStatus} />

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Credit Load Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">Current Credits</span>
                <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                  {currentCredits}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600 dark:text-gray-400">Minimum Required</span>
                <span className="font-medium">{minCredits}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600 dark:text-gray-400">Maximum Allowed</span>
                <span className="font-medium">{maxCredits}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600 dark:text-gray-400">Available Space</span>
                <span className="font-medium">{maxCredits - currentCredits}cr</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
