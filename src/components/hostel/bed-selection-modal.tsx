'use client';

import { motion } from 'framer-motion';
import { Bed, MapPin, DoorOpen, Users, AlertCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { BedSelectionDetails, StudentRoommate } from '@/types/portals';

interface BedSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  selection: BedSelectionDetails | null;
  onConfirm: () => void;
  isLoading?: boolean;
  roommates?: StudentRoommate[];
}

export function BedSelectionModal({
  isOpen,
  onClose,
  selection,
  onConfirm,
  isLoading = false,
  roommates = [],
}: BedSelectionModalProps) {
  if (!selection) return null;

  const { bed, room, hostel } = selection;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Confirm Bed Reservation</DialogTitle>
          <DialogDescription>
            Please review your selection before confirming your hostel reservation.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6">
            {/* Hostel Information */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Hostel Information
              </h3>
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Hostel Name:</span>
                  <span className="text-sm font-medium">{hostel.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Manager:</span>
                  <span className="text-sm font-medium">{hostel.manager}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Contact:</span>
                  <span className="text-sm font-medium">{hostel.managerPhone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Gender:</span>
                  <span className="text-sm font-medium">{hostel.gender}</span>
                </div>
              </div>
            </motion.div>

            <Separator />

            {/* Room & Bed Details */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <DoorOpen className="h-4 w-4" />
                Room & Bed Details
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-primary/5 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1">Room Number</p>
                  <p className="text-xl font-bold">{room.roomNumber}</p>
                  <p className="text-xs text-muted-foreground mt-1">Floor {room.floor}</p>
                </div>
                <div className="bg-primary/5 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1">Bed Number</p>
                  <p className="text-xl font-bold flex items-center gap-2">
                    <Bed className="h-5 w-5" />
                    {bed.bedNumber}
                  </p>
                  <p className="text-xs text-success-500 mt-1 font-medium">Available</p>
                </div>
              </div>
              {room.roomType && (
                <div className="mt-3 text-sm">
                  <span className="text-muted-foreground">Room Type: </span>
                  <span className="font-medium">{room.roomType}</span>
                </div>
              )}
            </motion.div>

            <Separator />

            {/* Roommates (if any) */}
            {roommates.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Current Roommates ({roommates.length})
                </h3>
                <div className="space-y-2">
                  {roommates.map((roommate, index) => (
                    <div
                      key={roommate.studentId}
                      className="bg-muted/50 rounded-lg p-3 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium">{roommate.name}</p>
                        <p className="text-xs text-muted-foreground">{roommate.course}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Level {roommate.level}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {roommates.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    You will be the first occupant in this room. Roommates may be assigned later.
                  </AlertDescription>
                </Alert>
              </motion.div>
            )}

            <Separator />

            {/* Price Information */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h3 className="font-semibold mb-3">Price Information</h3>
              <div className="bg-primary/5 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Accommodation Fee:</span>
                  <span className="text-2xl font-bold">₦{bed.price.toLocaleString()}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  This fee covers accommodation for the current semester.
                </p>
              </div>
            </motion.div>

            {/* Terms and Conditions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <h3 className="font-semibold mb-3">Terms & Conditions</h3>
              <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
                <ul className="space-y-2 list-disc list-inside text-muted-foreground">
                  <li>Reservation is valid for the current semester only</li>
                  <li>Accommodation fee must be paid within 7 days of reservation</li>
                  <li>Students must adhere to hostel rules and regulations</li>
                  <li>Damage to hostel property will be charged to the student</li>
                  <li>Subletting or bed swapping is strictly prohibited</li>
                  <li>Visitors must be registered at the security post</li>
                </ul>
              </div>
            </motion.div>
          </div>
        </ScrollArea>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={isLoading}>
            {isLoading ? 'Reserving...' : 'Confirm Reservation'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
