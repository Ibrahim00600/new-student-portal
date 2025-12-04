'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ServiceDeskPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to submit page
    router.replace('/dashboard/portals/service-desk/submit');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="text-muted-foreground">Redirecting to submit ticket...</p>
    </div>
  );
}
