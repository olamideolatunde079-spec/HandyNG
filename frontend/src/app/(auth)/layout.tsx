import type { Metadata } from 'next';
import { PublicHeader } from '@/components/layout';

export const metadata: Metadata = {
  title: { default: 'Account', template: '%s | HandyNG' },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <PublicHeader />

      {/* Auth card */}
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
