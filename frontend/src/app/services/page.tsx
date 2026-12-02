import type { Metadata } from 'next';
import Link from 'next/link';
import { fetchCategories } from '@/services/categories';
import { ServiceCategory } from '@/types/database';
import { ApiRequestError } from '@/lib/api';
import { PublicLayout } from '@/components/layout';
import ServicesDiscoveryClient from '@/components/discovery/ServicesDiscoveryClient';
import { ArrowRightIcon, MapPinIcon } from '@/components/ui/Icons';

export const metadata: Metadata = {
  title: 'Browse Services',
  description:
    'Explore local service categories on HandyNG across Jalingo, Taraba State and Nigeria.',
};

async function getCategories(): Promise<{ categories: ServiceCategory[]; loadError: boolean }> {
  try {
    const categories = await fetchCategories();
    return { categories, loadError: false };
  } catch (err) {
    if (err instanceof ApiRequestError) {
      console.error('[services]', err.message);
    }
    return { categories: [], loadError: true };
  }
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const sp = await searchParams;
  const { categories, loadError } = await getCategories();

  return (
    <PublicLayout>
      {/* Page Header */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
                <MapPinIcon size={13} />
                <span>Jalingo, Taraba State &amp; Nigeria</span>
              </div>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Browse Service Categories
              </h1>
              <p className="mt-2 text-sm sm:text-base text-ink-secondary leading-relaxed">
                Select a trade category to see artisans offering services in that field, or filter
                by keyword and preferred location.
              </p>
            </div>

            <Link
              href="/artisans"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 py-2.5 text-sm font-semibold text-ink hover:bg-brand-subtle hover:border-brand-border transition-colors self-start md:self-auto whitespace-nowrap"
            >
              <span>Browse Artisan Directory</span>
              <ArrowRightIcon size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <ServicesDiscoveryClient
          categories={categories}
          initialSearch={sp.search ?? sp.service ?? sp.category ?? ''}
          initialLocation={sp.location ?? ''}
          loadError={loadError}
        />
      </section>
    </PublicLayout>
  );
}
