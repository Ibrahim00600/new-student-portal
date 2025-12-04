'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Paperclip,
  Download,
  Send,
  User,
  MessageSquare,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { FloatTextarea } from '@/components/ui/float-textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import type { ServiceTicket, TicketReplyData } from '@/types/portals';

interface TicketDetailsProps {
  ticket: ServiceTicket;
  onReply?: (data: TicketReplyData) => void;
  onClose?: () => void;
  onReopen?: () => void;
  isReplying?: boolean;
  isClosing?: boolean;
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

export function TicketDetails({
  ticket,
  onReply,
  onClose,
  onReopen,
  isReplying = false,
  isClosing = false,
}: TicketDetailsProps) {
  const [replyMessage, setReplyMessage] = useState('');
  const [showReplyForm, setShowReplyForm] = useState(false);

  const StatusIcon = statusConfig[ticket.status].icon;
  const canReply = ticket.status !== 'Closed';
  const canClose = ticket.status === 'Resolved';
  const canReopen = ticket.status === 'Closed';

  const handleSubmitReply = () => {
    if (!replyMessage.trim() || !onReply) return;

    onReply({
      ticketId: ticket.id,
      message: replyMessage,
    });

    setReplyMessage('');
    setShowReplyForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-sm text-muted-foreground">
                    {ticket.ticketNumber}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn('gap-1', statusConfig[ticket.status].textColor)}
                  >
                    <StatusIcon className="h-3 w-3" />
                    {ticket.status}
                  </Badge>
                  <Badge className={cn('text-xs', priorityConfig[ticket.priority])}>
                    {ticket.priority}
                  </Badge>
                </div>
                <CardTitle className="text-2xl">{ticket.title}</CardTitle>
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <span>{ticket.complaintType}</span>
                  <span>•</span>
                  <span>{ticket.category}</span>
                  <span>•</span>
                  <span>Created {format(new Date(ticket.createdAt), 'MMM dd, yyyy')}</span>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>
      </motion.div>

      {/* Description */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>

            {/* Attachments */}
            {ticket.attachments && ticket.attachments.length > 0 && (
              <>
                <Separator className="my-4" />
                <div>
                  <h4 className="text-sm font-semibold mb-3">Attachments</h4>
                  <div className="space-y-2">
                    {ticket.attachments.map((attachment, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <Paperclip className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{attachment.split('/').pop()}</span>
                        </div>
                        <Button variant="ghost" size="sm" className="gap-2">
                          <Download className="h-4 w-4" />
                          Download
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Admin Response */}
      {ticket.adminResponse && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <p className="font-semibold mb-1">Admin Response:</p>
              <p className="text-sm">{ticket.adminResponse}</p>
            </AlertDescription>
          </Alert>
        </motion.div>
      )}

      {/* Responses Thread */}
      {ticket.responses && ticket.responses.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Responses ({ticket.responses.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {ticket.responses.map((response, index) => (
                <div
                  key={response.id}
                  className={cn(
                    'p-4 rounded-lg',
                    response.responderType === 'Student'
                      ? 'bg-primary/5 border border-primary/20'
                      : 'bg-muted/50'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="font-medium">{response.responderName}</p>
                          <p className="text-xs text-muted-foreground">
                            {response.responderType} •{' '}
                            {format(new Date(response.createdAt), 'MMM dd, yyyy h:mm a')}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm whitespace-pre-wrap">{response.message}</p>
                      {response.attachments && response.attachments.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {response.attachments.map((attachment, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 text-xs text-muted-foreground"
                            >
                              <Paperclip className="h-3 w-3" />
                              <span>{attachment.split('/').pop()}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Reply Form */}
      {canReply && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Reply to Ticket</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {showReplyForm ? (
                <>
                  <FloatTextarea
                    label="Your Reply"
                    value={replyMessage}
                    onChange={setReplyMessage}
                    placeholder="Type your message here..."
                    rows={4}
                    maxLength={500}
                    showCount
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowReplyForm(false);
                        setReplyMessage('');
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSubmitReply}
                      disabled={!replyMessage.trim() || isReplying}
                      className="gap-2"
                    >
                      {isReplying ? (
                        <>
                          <Clock className="h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Send Reply
                        </>
                      )}
                    </Button>
                  </div>
                </>
              ) : (
                <Button onClick={() => setShowReplyForm(true)} className="w-full gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Add Reply
                </Button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.5 }}
        className="flex justify-end gap-3"
      >
        {canReopen && onReopen && (
          <Button variant="outline" onClick={onReopen} className="gap-2">
            <AlertCircle className="h-4 w-4" />
            Reopen Ticket
          </Button>
        )}
        {canClose && onClose && (
          <Button variant="outline" onClick={onClose} disabled={isClosing} className="gap-2">
            {isClosing ? (
              <>
                <Clock className="h-4 w-4 animate-spin" />
                Closing...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Close Ticket
              </>
            )}
          </Button>
        )}
      </motion.div>
    </div>
  );
}
