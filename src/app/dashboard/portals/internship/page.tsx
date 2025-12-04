'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function InternshipPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to apply page
    router.replace('/dashboard/portals/internship/apply');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="text-muted-foreground">Redirecting to internship application...</p>
    </div>
  );
}
