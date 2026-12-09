'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoadingState } from '@/components/ui/LoadingState';

export default function ArtisanIndexPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/artisan/dashboard');
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <LoadingState label="Opening service provider portal…" />
    </div>
  );
}
