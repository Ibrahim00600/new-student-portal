'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bed, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Room, Bed as BedType } from '@/types/portals';

interface RoomGridProps {
  rooms: Room[];
  selectedBedId?: string;
  onBedSelect: (bed: BedType, room: Room) => void;
}

export function RoomGrid({ rooms, selectedBedId, onBedSelect }: RoomGridProps) {
  // Group rooms by floor
  const floors = Array.from(new Set(rooms.map((room) => room.floor))).sort((a, b) => a - b);
  const [activeFloor, setActiveFloor] = useState<number>(floors[0] || 1);

  // Get rooms for active floor
  const floorRooms = rooms.filter((room) => room.floor === activeFloor);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Select Room & Bed</span>
          {/* Legend */}
          <div className="flex gap-4 text-sm font-normal">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-success-500" />
              <span className="text-muted-foreground">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-warning-500" />
              <span className="text-muted-foreground">Reserved</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-destructive" />
              <span className="text-muted-foreground">Occupied</span>
            </div>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent>
        {/* Floor Selector */}
        <Tabs value={activeFloor.toString()} onValueChange={(val) => setActiveFloor(Number(val))}>
          <TabsList className="mb-6 w-full justify-start">
            {floors.map((floor) => (
              <TabsTrigger key={floor} value={floor.toString()}>
                Floor {floor}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Rooms Grid for Each Floor */}
          {floors.map((floor) => (
            <TabsContent key={floor} value={floor.toString()} className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence mode="wait">
                  {floorRooms.map((room) => (
                    <RoomCard
                      key={room.id}
                      room={room}
                      selectedBedId={selectedBedId}
                      onBedSelect={onBedSelect}
                    />
                  ))}
                </AnimatePresence>
              </div>

              {/* Empty State */}
              {floorRooms.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12 text-muted-foreground"
                >
                  <Bed className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No rooms available on this floor</p>
                </motion.div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}

interface RoomCardProps {
  room: Room;
  selectedBedId?: string;
  onBedSelect: (bed: BedType, room: Room) => void;
}

function RoomCard({ room, selectedBedId, onBedSelect }: RoomCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="border-2">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Room {room.roomNumber}</CardTitle>
            {room.roomType && (
              <Badge variant="outline" className="text-xs">
                {room.roomType}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">Capacity: {room.capacity} beds</p>
        </CardHeader>
        <CardContent>
          {/* Beds Grid */}
          <div className="grid grid-cols-2 gap-2">
            {room.beds.map((bed) => (
              <BedButton
                key={bed.id}
                bed={bed}
                isSelected={bed.id === selectedBedId}
                onSelect={() => onBedSelect(bed, room)}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

interface BedButtonProps {
  bed: BedType;
  isSelected: boolean;
  onSelect: () => void;
}

function BedButton({ bed, isSelected, onSelect }: BedButtonProps) {
  const isAvailable = bed.status === 'Available';
  const isReserved = bed.status === 'Reserved';
  const isOccupied = bed.status === 'Occupied';

  return (
    <motion.button
      whileHover={isAvailable ? { scale: 1.05 } : {}}
      whileTap={isAvailable ? { scale: 0.95 } : {}}
      onClick={() => isAvailable && onSelect()}
      disabled={!isAvailable}
      className={cn(
        'relative p-3 rounded-lg border-2 transition-all duration-200',
        'flex flex-col items-center justify-center gap-1',
        'disabled:cursor-not-allowed disabled:opacity-50',
        isAvailable && 'hover:border-primary hover:shadow-md',
        isSelected && 'border-primary bg-primary/10 ring-2 ring-primary/20',
        !isAvailable && !isSelected && 'border-muted'
      )}
    >
      {/* Selected Indicator */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-primary flex items-center justify-center"
        >
          <Check className="h-4 w-4 text-primary-foreground" />
        </motion.div>
      )}

      <Bed
        className={cn(
          'h-6 w-6',
          isAvailable && 'text-success-500',
          isReserved && 'text-warning-500',
          isOccupied && 'text-destructive'
        )}
      />
      <span className="text-xs font-medium">Bed {bed.bedNumber}</span>
      <div
        className={cn(
          'h-2 w-2 rounded-full',
          isAvailable && 'bg-success-500',
          isReserved && 'bg-warning-500',
          isOccupied && 'bg-destructive'
        )}
      />
      {isAvailable && (
        <span className="text-xs text-muted-foreground">₦{bed.price.toLocaleString()}</span>
      )}
    </motion.button>
  );
}
