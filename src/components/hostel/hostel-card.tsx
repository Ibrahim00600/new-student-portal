'use client';

import { motion } from 'framer-motion';
import { Building2, User, Bed, Wifi, Wind, Users } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Hostel } from '@/types/portals';

interface HostelCardProps {
  hostel: Hostel;
  onSelect: (hostelId: string) => void;
  isSelected?: boolean;
}

const facilityIcons: Record<string, React.ReactNode> = {
  WiFi: <Wifi className="h-4 w-4" />,
  AC: <Wind className="h-4 w-4" />,
  'Common Room': <Users className="h-4 w-4" />,
};

export function HostelCard({ hostel, onSelect, isSelected = false }: HostelCardProps) {
  const availabilityPercentage = (hostel.availableBeds / hostel.totalBeds) * 100;
  const isLowAvailability = availabilityPercentage < 20;
  const isNoAvailability = hostel.availableBeds === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
      className="h-full"
    >
      <Card
        className={cn(
          'h-full transition-all duration-300 cursor-pointer',
          isSelected && 'ring-2 ring-primary shadow-lg',
          isNoAvailability && 'opacity-60 cursor-not-allowed'
        )}
        onClick={() => !isNoAvailability && onSelect(hostel.id)}
      >
        <CardContent className="pt-6">
          {/* Hostel Image Placeholder */}
          <div className="relative mb-4 h-40 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center overflow-hidden">
            <Building2 className="h-16 w-16 text-primary/30" />
            {hostel.image && (
              <img
                src={hostel.image}
                alt={hostel.name}
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
            )}
            {/* Gender Badge */}
            <Badge
              className="absolute top-2 right-2"
              variant={hostel.gender === 'Male' ? 'default' : 'secondary'}
            >
              {hostel.gender}
            </Badge>
          </div>

          {/* Hostel Name */}
          <h3 className="text-xl font-semibold mb-2">{hostel.name}</h3>

          {/* Manager Info */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <User className="h-4 w-4" />
            <span>Manager: {hostel.manager}</span>
          </div>

          {/* Bed Availability */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Bed className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Availability</span>
              </div>
              <span
                className={cn(
                  'text-sm font-semibold',
                  isNoAvailability
                    ? 'text-destructive'
                    : isLowAvailability
                    ? 'text-warning-500'
                    : 'text-success-500'
                )}
              >
                {hostel.availableBeds}/{hostel.totalBeds} beds
              </span>
            </div>
            {/* Progress Bar */}
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${availabilityPercentage}%` }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className={cn(
                  'h-full rounded-full',
                  isNoAvailability
                    ? 'bg-destructive'
                    : isLowAvailability
                    ? 'bg-warning-500'
                    : 'bg-success-500'
                )}
              />
            </div>
          </div>

          {/* Facilities */}
          {hostel.facilities && hostel.facilities.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-2">Facilities:</p>
              <div className="flex flex-wrap gap-2">
                {hostel.facilities.map((facility, index) => (
                  <Badge key={index} variant="outline" className="gap-1">
                    {facilityIcons[facility] || null}
                    <span className="text-xs">{facility}</span>
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="pt-0">
          <Button
            className="w-full"
            disabled={isNoAvailability}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(hostel.id);
            }}
          >
            {isNoAvailability ? 'Fully Occupied' : isSelected ? 'Selected' : 'Select Hostel'}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
