'use client';

import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { TicketDetails } from '@/components/service-desk/ticket-details';
import {
  useTicketDetails,
  useReplyToTicket,
  useCloseTicket,
  useReopenTicket,
} from '@/hooks/use-service-desk';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'sonner';
import type { TicketReplyData } from '@/types/portals';

export default function TicketDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const ticketId = params.id as string;

  const { data: ticket, isLoading } = useTicketDetails(ticketId);
  const replyMutation = useReplyToTicket();
  const closeMutation = useCloseTicket();
  const reopenMutation = useReopenTicket();

  const handleReply = async (data: TicketReplyData) => {
    try {
      await replyMutation.mutateAsync(data);
      toast.success('Reply Sent', {
        description: 'Your reply has been added to the ticket.',
      });
    } catch (error) {
      toast.error('Reply Failed', {
        description: error instanceof Error ? error.message : 'Unable to send reply',
      });
    }
  };

  const handleClose = async () => {
    if (!ticket) return;

    try {
      await closeMutation.mutateAsync(ticket.id);
      toast.success('Ticket Closed', {
        description: 'The ticket has been closed successfully.',
      });
    } catch (error) {
      toast.error('Close Failed', {
        description: error instanceof Error ? error.message : 'Unable to close ticket',
      });
    }
  };

  const handleReopen = async () => {
    if (!ticket) return;

    try {
      await reopenMutation.mutateAsync(ticket.id);
      toast.success('Ticket Reopened', {
        description: 'The ticket has been reopened successfully.',
      });
    } catch (error) {
      toast.error('Reopen Failed', {
        description: error instanceof Error ? error.message : 'Unable to reopen ticket',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <h2 className="text-2xl font-bold mb-2">Ticket Not Found</h2>
        <p className="text-muted-foreground mb-6">
          The ticket you&apos;re looking for doesn&apos;t exist or has been removed.
        </p>
        <Button onClick={() => router.push('/dashboard/portals/service-desk/tickets')}>
          Back to Tickets
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button
        variant="ghost"
        className="gap-2"
        onClick={() => router.push('/dashboard/portals/service-desk/tickets')}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Tickets
      </Button>

      {/* Ticket Details */}
      <TicketDetails
        ticket={ticket}
        onReply={handleReply}
        onClose={handleClose}
        onReopen={handleReopen}
        isReplying={replyMutation.isPending}
        isClosing={closeMutation.isPending}
      />
    </div>
  );
}
