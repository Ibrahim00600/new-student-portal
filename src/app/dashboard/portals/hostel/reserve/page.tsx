'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { HostelCard } from '@/components/hostel/hostel-card';
import { RoomGrid } from '@/components/hostel/room-grid';
import { BedSelectionModal } from '@/components/hostel/bed-selection-modal';
import {
  useHostels,
  useHostelRooms,
  useCheckClearance,
  useReserveHostel,
} from '@/hooks/use-hostel';
import { useAuth } from '@/hooks/use-auth';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import type { Bed, Room, BedSelectionDetails } from '@/types/portals';

type Step = 'hostel-selection' | 'room-selection' | 'confirmation';

export default function HostelReservePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState<Step>('hostel-selection');
  const [selectedHostelId, setSelectedHostelId] = useState<string>('');
  const [selectedBed, setSelectedBed] = useState<BedSelectionDetails | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Fetch data
  const { data: clearance, isLoading: clearanceLoading } = useCheckClearance();
  const { data: hostels, isLoading: hostelsLoading } = useHostels(user?.Gender || '');
  const { data: rooms, isLoading: roomsLoading } = useHostelRooms(selectedHostelId);
  const reserveMutation = useReserveHostel();

  // Handle hostel selection
  const handleHostelSelect = (hostelId: string) => {
    setSelectedHostelId(hostelId);
    setCurrentStep('room-selection');
  };

  // Handle bed selection
  const handleBedSelect = (bed: Bed, room: Room) => {
    const hostel = hostels?.find((h) => h.id === selectedHostelId);
    if (hostel) {
      setSelectedBed({ bed, room, hostel });
      setShowConfirmModal(true);
    }
  };

  // Handle reservation confirmation
  const handleConfirmReservation = async () => {
    if (!selectedBed || !user) return;

    try {
      await reserveMutation.mutateAsync({
        hostelId: selectedBed.hostel.id,
        roomId: selectedBed.room.id,
        bedId: selectedBed.bed.id,
        session: new Date().getFullYear().toString(), // TODO: Get from system settings
        semester: user.studentSemester,
      });

      toast.success('Hostel Reserved Successfully', {
        description: 'Your hostel bed has been reserved. Please proceed to payment.',
      });

      router.push('/dashboard/portals/hostel/my-room');
    } catch (error) {
      toast.error('Reservation Failed', {
        description: error instanceof Error ? error.message : 'Unable to reserve hostel bed',
      });
    }
  };

  // Handle back navigation
  const handleBack = () => {
    if (currentStep === 'room-selection') {
      setCurrentStep('hostel-selection');
      setSelectedHostelId('');
      setSelectedBed(null);
    }
  };

  // Loading state
  if (clearanceLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  // Financial clearance check
  if (clearance && !clearance.isCleared) {
    return (
      <div className="max-w-2xl mx-auto mt-12">
        <Alert variant="destructive" className="border-2">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle className="text-lg font-semibold">Financial Clearance Required</AlertTitle>
          <AlertDescription className="mt-2 space-y-3">
            <p>
              You must clear all outstanding payments before you can reserve a hostel bed.
            </p>
            {clearance.outstandingAmount && (
              <p className="font-semibold">
                Outstanding Amount: ₦{clearance.outstandingAmount.toLocaleString()}
              </p>
            )}
            <div className="flex gap-2 mt-4">
              <Button variant="outline" onClick={() => router.push('/dashboard/payment')}>
                Go to Payment
              </Button>
              <Button variant="ghost" onClick={() => router.push('/dashboard')}>
                Back to Dashboard
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Reserve Hostel</h1>
        <p className="text-muted-foreground mt-2">
          Select your preferred hostel, room, and bed for the current semester.
        </p>
      </div>

      {/* Clearance Success Alert */}
      {clearance?.isCleared && (
        <Alert className="border-success-500 bg-success-500/10">
          <CheckCircle2 className="h-5 w-5 text-success-500" />
          <AlertTitle className="text-success-500">Financially Cleared</AlertTitle>
          <AlertDescription>
            You are cleared to proceed with hostel reservation.
          </AlertDescription>
        </Alert>
      )}

      {/* Step Indicator */}
      <div className="flex items-center justify-center gap-4 py-6">
        <StepIndicator
          number={1}
          label="Select Hostel"
          isActive={currentStep === 'hostel-selection'}
          isCompleted={currentStep !== 'hostel-selection'}
        />
        <div className="h-px w-12 bg-border" />
        <StepIndicator
          number={2}
          label="Select Room & Bed"
          isActive={currentStep === 'room-selection'}
          isCompleted={false}
        />
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {/* Step 1: Hostel Selection */}
        {currentStep === 'hostel-selection' && (
          <motion.div
            key="hostel-selection"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {hostelsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-96" />
                ))}
              </div>
            ) : hostels && hostels.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {hostels.map((hostel) => (
                  <HostelCard
                    key={hostel.id}
                    hostel={hostel}
                    onSelect={handleHostelSelect}
                    isSelected={hostel.id === selectedHostelId}
                  />
                ))}
              </div>
            ) : (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>No Hostels Available</AlertTitle>
                <AlertDescription>
                  There are no hostels available for your gender category at this time.
                </AlertDescription>
              </Alert>
            )}
          </motion.div>
        )}

        {/* Step 2: Room & Bed Selection */}
        {currentStep === 'room-selection' && (
          <motion.div
            key="room-selection"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <Button variant="outline" onClick={handleBack} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Hostels
            </Button>

            {roomsLoading ? (
              <Skeleton className="h-96" />
            ) : rooms && rooms.length > 0 ? (
              <RoomGrid
                rooms={rooms}
                selectedBedId={selectedBed?.bed.id}
                onBedSelect={handleBedSelect}
              />
            ) : (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>No Rooms Available</AlertTitle>
                <AlertDescription>
                  There are no available rooms in this hostel at this time.
                </AlertDescription>
              </Alert>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <BedSelectionModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        selection={selectedBed}
        onConfirm={handleConfirmReservation}
        isLoading={reserveMutation.isPending}
      />
    </div>
  );
}

// Step Indicator Component
interface StepIndicatorProps {
  number: number;
  label: string;
  isActive: boolean;
  isCompleted: boolean;
}

function StepIndicator({ number, label, isActive, isCompleted }: StepIndicatorProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        animate={{
          scale: isActive ? 1.1 : 1,
          backgroundColor: isCompleted || isActive ? 'hsl(var(--primary))' : 'hsl(var(--muted))',
        }}
        transition={{ duration: 0.2 }}
        className="h-10 w-10 rounded-full flex items-center justify-center text-sm font-semibold"
      >
        {isCompleted ? (
          <CheckCircle2 className="h-5 w-5 text-primary-foreground" />
        ) : (
          <span className={isActive ? 'text-primary-foreground' : 'text-muted-foreground'}>
            {number}
          </span>
        )}
      </motion.div>
      <span className={`text-sm ${isActive ? 'font-medium' : 'text-muted-foreground'}`}>
        {label}
      </span>
    </div>
  );
}
