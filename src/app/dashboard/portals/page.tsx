'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Briefcase,
  HelpCircle,
  FileText,
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const portals = [
  {
    title: 'Hostel Portal',
    description: 'Reserve a hostel room and view your accommodation details',
    icon: Building2,
    href: '/dashboard/portals/hostel/reserve',
    color: 'text-blue-600',
    bgColor: 'bg-blue-600/10',
    actions: [
      { label: 'Reserve Hostel', href: '/dashboard/portals/hostel/reserve' },
      { label: 'My Room', href: '/dashboard/portals/hostel/my-room' },
    ],
  },
  {
    title: 'Internship Portal',
    description: 'Apply for internship letters and track your application status',
    icon: Briefcase,
    href: '/dashboard/portals/internship/apply',
    color: 'text-green-600',
    bgColor: 'bg-green-600/10',
    actions: [
      { label: 'Apply for Internship', href: '/dashboard/portals/internship/apply' },
    ],
  },
  {
    title: 'Service Desk',
    description: 'Submit support tickets and get help with your issues',
    icon: HelpCircle,
    href: '/dashboard/portals/service-desk/submit',
    color: 'text-orange-600',
    bgColor: 'bg-orange-600/10',
    actions: [
      { label: 'Submit Ticket', href: '/dashboard/portals/service-desk/submit' },
      { label: 'My Tickets', href: '/dashboard/portals/service-desk/tickets' },
    ],
  },
  {
    title: 'Transcript Request',
    description: 'Request official or unofficial transcripts for your academic records',
    icon: FileText,
    href: '/dashboard/portals/transcript',
    color: 'text-purple-600',
    bgColor: 'bg-purple-600/10',
    actions: [
      { label: 'Request Transcript', href: '/dashboard/portals/transcript' },
    ],
  },
];

export default function PortalsPage() {
  const router = useRouter();

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Student Portals</h1>
        <p className="text-muted-foreground mt-2">
          Access various student services and resources
        </p>
      </div>

      {/* Portal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {portals.map((portal, index) => {
          const Icon = portal.icon;
          return (
            <motion.div
              key={portal.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow duration-200">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${portal.bgColor}`}>
                      <Icon className={`h-6 w-6 ${portal.color}`} />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-xl">{portal.title}</CardTitle>
                      <CardDescription className="mt-1">
                        {portal.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {portal.actions.map((action) => (
                    <Button
                      key={action.label}
                      variant="outline"
                      className="w-full justify-between group"
                      onClick={() => router.push(action.href)}
                    >
                      {action.label}
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Help */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-primary" />
              Need Help?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              If you have any questions or need assistance with any of the portals, please:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Submit a ticket through the Service Desk portal</li>
              <li>Contact the relevant office directly</li>
              <li>Check the Help Center for common questions</li>
            </ul>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
