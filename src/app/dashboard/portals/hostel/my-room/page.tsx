'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  User,
  Phone,
  MapPin,
  Bed,
  Calendar,
  Users,
  AlertCircle,
  BookOpen,
  PhoneCall,
  XCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useMyRoom, useCancelReservation } from '@/hooks/use-hostel';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

export default function MyRoomPage() {
  const router = useRouter();
  const { data: reservation, isLoading } = useMyRoom();
  const cancelMutation = useCancelReservation();
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const handleCancelReservation = async () => {
    if (!reservation) return;

    try {
      await cancelMutation.mutateAsync(reservation.id);
      toast.success('Reservation Cancelled', {
        description: 'Your hostel reservation has been cancelled successfully.',
      });
      setShowCancelDialog(false);
      router.push('/dashboard/portals/hostel/reserve');
    } catch (error) {
      toast.error('Cancellation Failed', {
        description: error instanceof Error ? error.message : 'Unable to cancel reservation',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  // No reservation found
  if (!reservation) {
    return (
      <div className="max-w-2xl mx-auto mt-12">
        <Alert>
          <AlertCircle className="h-5 w-5" />
          <AlertTitle className="text-lg">No Active Reservation</AlertTitle>
          <AlertDescription className="mt-2 space-y-3">
            <p>You do not have an active hostel reservation for this semester.</p>
            <Button onClick={() => router.push('/dashboard/portals/hostel/reserve')}>
              Reserve a Hostel
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">My Room</h1>
        <p className="text-muted-foreground mt-2">View your current hostel reservation details</p>
      </div>

      {/* Status Alert */}
      <Alert className="border-success-500 bg-success-500/10">
        <AlertCircle className="h-5 w-5 text-success-500" />
        <AlertTitle className="text-success-500">Active Reservation</AlertTitle>
        <AlertDescription>
          Your hostel bed is reserved for the current semester ({reservation.session} - Semester{' '}
          {reservation.semester}).
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Reservation Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Hostel & Room Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Accommodation Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Hostel Info */}
                <div>
                  <h3 className="font-semibold mb-3 text-lg">{reservation.hostelName}</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-muted/50 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <MapPin className="h-4 w-4" />
                        <span className="text-xs">Floor</span>
                      </div>
                      <p className="text-2xl font-bold">Floor {reservation.floor}</p>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <span className="text-xs">Room Number</span>
                      </div>
                      <p className="text-2xl font-bold">{reservation.roomNumber}</p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Bed Info */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Bed className="h-5 w-5 text-primary" />
                    <h4 className="font-semibold">Your Bed</h4>
                  </div>
                  <div className="bg-primary/5 rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Bed Number</p>
                      <p className="text-3xl font-bold text-primary">{reservation.bedNumber}</p>
                    </div>
                    <Badge variant="outline" className="bg-success-500/10 text-success-500">
                      Reserved
                    </Badge>
                  </div>
                </div>

                <Separator />

                {/* Reservation Date */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <h4 className="font-semibold">Reservation Date</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {(() => {
                      try {
                        if (!reservation.reservationDate) return 'Date not available';
                        const date = new Date(reservation.reservationDate);
                        if (isNaN(date.getTime())) return 'Invalid date';
                        return format(date, 'MMMM dd, yyyy');
                      } catch (error) {
                        return 'Date not available';
                      }
                    })()}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Roommates */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Roommates
                </CardTitle>
                <CardDescription>
                  {reservation.roommates && reservation.roommates.length > 0
                    ? `You have ${reservation.roommates.length} roommate(s)`
                    : 'No roommates assigned yet'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {reservation.roommates && reservation.roommates.length > 0 ? (
                  <div className="space-y-3">
                    {reservation.roommates.map((roommate) => (
                      <div
                        key={roommate.studentId}
                        className="flex items-center justify-between p-4 bg-muted/50 rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{roommate.name}</p>
                          <p className="text-sm text-muted-foreground">{roommate.course}</p>
                        </div>
                        <Badge variant="outline">Level {roommate.level}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      You are currently the only occupant. Roommates may be assigned as more
                      students reserve beds in this room.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Hostel Rules */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Hostel Rules & Regulations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>Maintain cleanliness in your room and common areas</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>Respect quiet hours from 10:00 PM to 6:00 AM</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>Visitors must be registered at the security post</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>No cooking in the rooms - use designated kitchen areas</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>Report any maintenance issues to the hostel manager immediately</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>Damage to hostel property will be charged to the student</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-bold">•</span>
                    <span>Subletting or unauthorized bed swapping is prohibited</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Sidebar - Manager Contact & Actions */}
        <div className="space-y-6">
          {/* Manager Contact */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Hostel Manager</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{reservation.manager}</p>
                    <p className="text-xs text-muted-foreground">Manager</p>
                  </div>
                </div>
                <Separator />
                <Button className="w-full gap-2" variant="outline">
                  <PhoneCall className="h-4 w-4" />
                  {reservation.managerPhone}
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  Contact the manager for any hostel-related issues or inquiries
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" variant="outline">
                  <Phone className="h-4 w-4 mr-2" />
                  Contact Manager
                </Button>
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => router.push('/dashboard/portals/service-desk/submit')}
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Report Issue
                </Button>
                <Separator />
                <Button
                  className="w-full"
                  variant="destructive"
                  onClick={() => setShowCancelDialog(true)}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Cancel Reservation
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Reservation?</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel your hostel reservation? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Cancelling your reservation will free up your bed for other students. You will need
              to make a new reservation if you change your mind.
            </AlertDescription>
          </Alert>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
              Keep Reservation
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancelReservation}
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Reservation'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
