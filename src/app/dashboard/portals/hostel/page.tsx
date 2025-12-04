'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function HostelPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to reserve page
    router.replace('/dashboard/portals/hostel/reserve');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="text-muted-foreground">Redirecting to hostel reservation...</p>
    </div>
  );
}
