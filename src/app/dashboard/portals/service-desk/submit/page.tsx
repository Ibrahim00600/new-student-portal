'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, HelpCircle, Book, Wrench } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ServiceDeskForm } from '@/components/service-desk/ticket-form';
import { useTicketTypes, useSubmitTicket, useTickets } from '@/hooks/use-service-desk';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import type { TicketFormData } from '@/types/portals';

export default function SubmitTicketPage() {
  const router = useRouter();
  const { data: ticketTypes, isLoading: typesLoading } = useTicketTypes();
  const { data: recentTickets } = useTickets();
  const submitMutation = useSubmitTicket();

  const handleSubmit = async (data: TicketFormData) => {
    try {
      const ticket = await submitMutation.mutateAsync(data);
      toast.success('Ticket Submitted Successfully', {
        description: `Your ticket ${ticket.ticketNumber} has been created and is being reviewed.`,
      });
      router.push('/dashboard/portals/service-desk/tickets');
    } catch (error) {
      toast.error('Submission Failed', {
        description: error instanceof Error ? error.message : 'Unable to submit ticket',
      });
    }
  };

  if (typesLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Submit Support Ticket</h1>
        <p className="text-muted-foreground mt-2">
          Get help with technical, academic, or administrative issues
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2">
          {ticketTypes && ticketTypes.length > 0 ? (
            <ServiceDeskForm
              ticketTypes={ticketTypes}
              onSubmit={handleSubmit}
              isLoading={submitMutation.isPending}
            />
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                Unable to load ticket types. Please try again later.
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => router.push('/dashboard/portals/service-desk/tickets')}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  View My Tickets
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => router.push('/dashboard/help')}
                >
                  <Book className="h-4 w-4" />
                  Help Center
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Common Issues */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <HelpCircle className="h-5 w-5" />
                  Common Issues
                </CardTitle>
                <CardDescription>Quick solutions to frequent problems</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="font-medium mb-1">Portal Login Issues</p>
                    <p className="text-xs text-muted-foreground">
                      Try clearing your browser cache or resetting your password
                    </p>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Registration Problems</p>
                    <p className="text-xs text-muted-foreground">
                      Ensure you&apos;re within the registration period and have cleared fees
                    </p>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Payment Not Reflecting</p>
                    <p className="text-xs text-muted-foreground">
                      Allow 24-48 hours for payment verification. Upload proof of payment
                    </p>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Result Complaints</p>
                    <p className="text-xs text-muted-foreground">
                      Submit within 14 days of result publication with supporting evidence
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Tickets */}
          {recentTickets && recentTickets.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Recent Tickets</CardTitle>
                  <CardDescription>Your latest {recentTickets.length} tickets</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {recentTickets.slice(0, 3).map((ticket) => (
                    <div
                      key={ticket.id}
                      className="p-3 bg-muted/50 rounded-lg cursor-pointer hover:bg-muted transition-colors"
                      onClick={() =>
                        router.push(`/dashboard/portals/service-desk/tickets/${ticket.id}`)
                      }
                    >
                      <p className="text-sm font-medium truncate">{ticket.title}</p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-muted-foreground">
                          {ticket.ticketNumber}
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            ticket.status === 'Open'
                              ? 'text-blue-500'
                              : ticket.status === 'Resolved'
                              ? 'text-success-500'
                              : 'text-warning-500'
                          }`}
                        >
                          {ticket.status}
                        </span>
                      </div>
                    </div>
                  ))}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    onClick={() => router.push('/dashboard/portals/service-desk/tickets')}
                  >
                    View All Tickets
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Help Resources */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-primary" />
                  Need Immediate Help?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="text-muted-foreground">
                  For urgent issues, you can contact our support team directly:
                </p>
                <div className="space-y-2">
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-muted-foreground">support@cosmopolitan.edu</p>
                  </div>
                  <div>
                    <p className="font-medium">Phone</p>
                    <p className="text-muted-foreground">+234 XXX XXX XXXX</p>
                  </div>
                  <div>
                    <p className="font-medium">Office Hours</p>
                    <p className="text-muted-foreground">Mon - Fri, 8:00 AM - 5:00 PM</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
