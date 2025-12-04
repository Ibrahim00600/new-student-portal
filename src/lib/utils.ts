import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format a number as currency
 * @param amount - The amount to format
 * @param currency - Currency symbol (default: ₦)
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number, currency: string = '₦'): string {
  return `${currency}${amount.toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format GPA to 2 decimal places
 * @param gpa - GPA value
 * @returns Formatted GPA string
 */
export function formatGPA(gpa: number | null | undefined): string {
  if (gpa == null || isNaN(gpa)) return '0.00';
  return gpa.toFixed(2);
}

/**
 * Calculate percentage
 * @param completed - Completed units
 * @param total - Total units
 * @returns Percentage value (0-100)
 */
export function calculatePercentage(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

/**
 * Get time status based on start and end time
 * @param startTime - Start time in HH:mm format
 * @param endTime - End time in HH:mm format
 * @returns Status: Upcoming, In Progress, or Completed
 */
export function getTimeStatus(
  startTime: string,
  endTime: string
): 'Upcoming' | 'In Progress' | 'Completed' {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();

  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);

  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;

  if (currentTime < startMinutes) {
    return 'Upcoming';
  } else if (currentTime >= startMinutes && currentTime <= endMinutes) {
    return 'In Progress';
  } else {
    return 'Completed';
  }
}

/**
 * Get GPA color class based on value
 * @param gpa - GPA value
 * @returns Tailwind color class
 */
export function getGPAColor(gpa: number | null | undefined): string {
  if (gpa == null || isNaN(gpa)) return 'text-gray-600';
  if (gpa >= 3.5) return 'text-green-600';
  if (gpa >= 2.5) return 'text-yellow-600';
  return 'text-red-600';
}

/**
 * Get time-based greeting
 * @returns Greeting message
 */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
