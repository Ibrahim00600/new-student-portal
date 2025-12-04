'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  FileText,
  GraduationCap,
  Calendar,
  CheckSquare,
  CreditCard,
  Grid,
  Settings,
  ChevronLeft,
  BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

const navItems = [
  { icon: Home, label: 'Dashboard', href: '/dashboard' },
  { icon: FileText, label: 'Registration', href: '/dashboard/registration' },
  { icon: GraduationCap, label: 'Results', href: '/dashboard/results' },
  { icon: BarChart3, label: 'Assessment', href: '/dashboard/assessment' },
  { icon: Calendar, label: 'Timetable', href: '/dashboard/timetable' },
  { icon: CheckSquare, label: 'Attendance', href: '/dashboard/attendance' },
  { icon: CreditCard, label: 'Payment', href: '/dashboard/payment' },
  { icon: Grid, label: 'Portals', href: '/dashboard/portals' },
  { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const getInitials = () => {
    if (!user?.firstName || !user?.surname) return 'U';
    return `${user.firstName.charAt(0)}${user.surname.charAt(0)}`;
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-16 z-40 flex h-[calc(100vh-4rem)] flex-col border-r bg-white transition-all duration-300',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0',
          isCollapsed ? 'lg:w-20' : 'lg:w-64',
          'w-64'
        )}
      >
        {/* Collapse Button (Desktop Only) */}
        <div className="hidden lg:block">
          <Button
            variant="ghost"
            size="icon"
            className="absolute -right-3 top-4 z-50 h-6 w-6 rounded-full border bg-white shadow-md"
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            <ChevronLeft
              className={cn(
                'h-4 w-4 transition-transform',
                isCollapsed && 'rotate-180'
              )}
            />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                    : 'text-gray-700 hover:bg-gray-100',
                  isCollapsed && 'lg:justify-center lg:px-2'
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!isCollapsed && (
                  <span className="truncate lg:block">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <Separator />

        {/* Profile Section */}
        <div className="p-4">
          <div
            className={cn(
              'flex items-center gap-3 rounded-lg bg-gray-50 p-3',
              isCollapsed && 'lg:justify-center lg:p-2'
            )}
          >
            <Avatar className="h-10 w-10 shrink-0">
              <AvatarImage
                src={user?.passportPath}
                alt={`${user?.firstName} ${user?.surname}`}
              />
              <AvatarFallback className="bg-blue-600 text-white">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
            {!isCollapsed && (
              <div className="min-w-0 flex-1 lg:block">
                <p className="truncate text-sm font-medium text-gray-900">
                  {user?.firstName} {user?.surname}
                </p>
                <p className="truncate text-xs text-gray-500">
                  {user?.studentId}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
