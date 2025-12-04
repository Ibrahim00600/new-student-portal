'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  UserPlus,
  FileEdit,
  RefreshCw,
  BarChart3,
  PauseCircle,
  MessageSquare,
  Printer,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Clock,
  Home,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAuthStore } from '@/stores/auth-store';

interface RegistrationOption {
  title: string;
  description: string;
  href: string;
  icon: React.ElementType;
  iconColor: string;
  bgColor: string;
  available: boolean;
  newStudent?: boolean;
}

interface RegistrationStatus {
  isRegistrationOpen: boolean;
  registrationPeriodStart?: string;
  registrationPeriodEnd?: string;
  isNewStudent: boolean;
  hasRegistered: boolean;
  registrationDeadline?: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
    },
  },
};

export default function RegistrationPage() {
  const { user } = useAuthStore();

  // Fetch registration status
  const { data: registrationStatus, isLoading } = useQuery<RegistrationStatus>({
    queryKey: ['registration-status', user?.StudentID],
    queryFn: async () => {
      const response = await fetch('/api/registration/status');
      if (!response.ok) throw new Error('Failed to fetch registration status');
      const result = await response.json();
      const data = result.data || result;

      // DEVELOPMENT MODE: Override registration status to always be open
      if (process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_DEV_MODE === 'true') {
        console.log('[DEV MODE] Overriding registration status to open');
        return {
          ...data,
          isRegistrationOpen: true,
        };
      }

      return data;
    },
  });

  const registrationOptions: RegistrationOption[] = [
    {
      title: 'New Student Registration',
      description: 'First-time registration for new students entering the university',
      href: '/dashboard/registration/new-student',
      icon: UserPlus,
      iconColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
      available: registrationStatus?.isNewStudent || false,
      newStudent: true,
    },
    {
      title: 'Register Modules',
      description: 'Register for fresh modules and carry-over modules',
      href: '/dashboard/registration/register-modules',
      icon: FileEdit,
      iconColor: 'text-green-600',
      bgColor: 'bg-green-50',
      available: !registrationStatus?.isNewStudent,
    },
    {
      title: 'Add/Drop Modules',
      description: 'Add or drop modules from your current registration',
      href: '/dashboard/registration/add-drop',
      icon: RefreshCw,
      iconColor: 'text-orange-600',
      bgColor: 'bg-orange-50',
      available: registrationStatus?.hasRegistered || false,
    },
    {
      title: 'Module Evaluation',
      description: 'Evaluate and provide feedback on your registered modules',
      href: '/dashboard/registration/module-evaluation',
      icon: BarChart3,
      iconColor: 'text-purple-600',
      bgColor: 'bg-purple-50',
      available: registrationStatus?.hasRegistered || false,
    },
    {
      title: 'Defer Semester',
      description: 'Apply to defer your current semester registration',
      href: '/dashboard/registration/defer',
      icon: PauseCircle,
      iconColor: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      available: true,
    },
    {
      title: 'Registration Complaints',
      description: 'Submit and track registration-related complaints',
      href: '/dashboard/registration/complaint',
      icon: MessageSquare,
      iconColor: 'text-red-600',
      bgColor: 'bg-red-50',
      available: true,
    },
    {
      title: 'Print Registration',
      description: 'Print your registration confirmation and module list',
      href: '/dashboard/registration/print',
      icon: Printer,
      iconColor: 'text-gray-600',
      bgColor: 'bg-gray-50',
      available: registrationStatus?.hasRegistered || false,
    },
  ];

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      </div>
    );
  }

  const getRegistrationStatusBanner = () => {
    // Development mode banner
    if (process.env.NEXT_PUBLIC_DEV_MODE === 'true') {
      return (
        <Alert className="border-purple-300 bg-purple-50 dark:bg-purple-950/20">
          <AlertCircle className="h-5 w-5 text-purple-600" />
          <AlertTitle className="text-purple-900 dark:text-purple-100">
            Development Mode Active
          </AlertTitle>
          <AlertDescription className="text-purple-800 dark:text-purple-200">
            Registration is open with all restrictions bypassed for development purposes. Financial clearance and period checks are disabled.
          </AlertDescription>
        </Alert>
      );
    }

    if (!registrationStatus?.isRegistrationOpen) {
      return (
        <Alert className="border-yellow-300 bg-yellow-50 dark:bg-yellow-950/20">
          <Clock className="h-5 w-5 text-yellow-600" />
          <AlertTitle className="text-yellow-900 dark:text-yellow-100">
            Registration Period Closed
          </AlertTitle>
          <AlertDescription className="text-yellow-800 dark:text-yellow-200">
            {registrationStatus?.registrationPeriodStart ? (
              <>
                Registration will open on{' '}
                {new Date(registrationStatus.registrationPeriodStart).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </>
            ) : (
              'The registration period is currently closed. Please check back later.'
            )}
          </AlertDescription>
        </Alert>
      );
    }

    if (registrationStatus?.hasRegistered) {
      return (
        <Alert className="border-green-300 bg-green-50 dark:bg-green-950/20">
          <CheckCircle2 className="h-5 w-5 text-green-600" />
          <AlertTitle className="text-green-900 dark:text-green-100">
            Registration Complete
          </AlertTitle>
          <AlertDescription className="text-green-800 dark:text-green-200">
            You have successfully registered for this semester. You can still add/drop modules or print
            your registration.
          </AlertDescription>
        </Alert>
      );
    }

    return (
      <Alert className="border-blue-300 bg-blue-50 dark:bg-blue-950/20">
        <AlertCircle className="h-5 w-5 text-blue-600" />
        <AlertTitle className="text-blue-900 dark:text-blue-100">
          Registration Open
        </AlertTitle>
        <AlertDescription className="text-blue-800 dark:text-blue-200">
          {registrationStatus?.registrationDeadline ? (
            <>
              Registration deadline:{' '}
              {new Date(registrationStatus.registrationDeadline).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
              . Please complete your registration before the deadline.
            </>
          ) : (
            'Registration is now open. Please complete your registration as soon as possible.'
          )}
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-50 p-4 lg:p-8">
      <div className="container mx-auto max-w-7xl space-y-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <Home className="h-4 w-4" />
          <ChevronRight className="h-4 w-4" />
          <Link href="/dashboard" className="hover:text-gray-900">
            Dashboard
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-gray-900">Registration</span>
        </nav>

        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Student Registration
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your module registration and related services
          </p>
        </motion.div>

        {/* Registration Status Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          {getRegistrationStatusBanner()}
        </motion.div>

        {/* Registration Options Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {registrationOptions.map((option) => {
            const Icon = option.icon;
            // In development mode, make all options available (except new student check)
            const isDevelopment = process.env.NEXT_PUBLIC_DEV_MODE === 'true';
            const isAvailable = isDevelopment
              ? option.available || !option.newStudent // All available except new student specific
              : (option.available && registrationStatus?.isRegistrationOpen);
            const isNewStudentOption = option.newStudent;

            return (
              <motion.div key={option.href} variants={itemVariants}>
                <Card
                  className={`h-full transition-all duration-300 ${
                    isAvailable
                      ? 'hover:shadow-lg hover:scale-[1.02] cursor-pointer border-gray-200'
                      : 'opacity-60 cursor-not-allowed bg-gray-50/50'
                  }`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div
                        className={`p-3 rounded-lg ${option.bgColor} ${
                          isAvailable ? '' : 'grayscale'
                        }`}
                      >
                        <Icon className={`h-6 w-6 ${option.iconColor}`} />
                      </div>
                      {!isAvailable && (
                        <Badge variant="outline" className="text-xs">
                          {isNewStudentOption && !registrationStatus?.isNewStudent
                            ? 'N/A'
                            : 'Unavailable'}
                        </Badge>
                      )}
                      {isAvailable && option.newStudent && (
                        <Badge className="bg-blue-600 text-white text-xs">New</Badge>
                      )}
                    </div>
                    <CardTitle className="text-lg mt-4">{option.title}</CardTitle>
                    <CardDescription className="text-sm">{option.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isAvailable ? (
                      <Link href={option.href}>
                        <Button className="w-full group" variant="outline">
                          <span>Continue</span>
                          <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Button>
                      </Link>
                    ) : (
                      <Button className="w-full" variant="outline" disabled>
                        {isNewStudentOption && !registrationStatus?.isNewStudent
                          ? 'Not Applicable'
                          : 'Not Available'}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Help Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-100">
                <AlertCircle className="h-5 w-5" />
                Need Help?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                If you encounter any issues during registration or have questions:
              </p>
              <ul className="list-disc list-inside text-sm text-blue-700 dark:text-blue-300 space-y-1">
                <li>Contact the Registry Office: registry@cosmopolitan.ac.zm</li>
                <li>Call: +260 XXX XXX XXX</li>
                <li>
                  Visit the{' '}
                  <Link href="/dashboard/registration/complaint" className="underline font-medium">
                    Registration Complaints
                  </Link>{' '}
                  page to submit an issue
                </li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
