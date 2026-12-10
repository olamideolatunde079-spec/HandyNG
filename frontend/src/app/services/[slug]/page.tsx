import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { fetchCategories, fetchCategoryBySlug } from '@/services/categories';
import { api } from '@/lib/api';
import { ServiceCategory } from '@/types/database';
import MarketplaceProtectedGuard from '@/components/auth/MarketplaceProtectedGuard';
import { Card, ImagePlaceholder } from '@/components/ui';
import {
  ArrowLeftIcon,
  BriefcaseIcon,
  ShieldCheckIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import CategoryDetailClient, {
  ServiceWithArtisan,
} from '@/components/discovery/CategoryDetailClient';
import { getCategoryMedia } from '@/lib/categoryMedia';

export async function generateStaticParams() {
  try {
    const categories = await fetchCategories();
    return categories.map((c) => ({ slug: c.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const cat = await fetchCategoryBySlug(slug);
    return {
      title: cat.name,
      description:
        cat.description ??
        `Browse ${cat.name} artisans on HandyNG in Jalingo, Taraba State and across Nigeria.`,
    };
  } catch {
    return { title: 'Category Not Found' };
  }
}

async function getCategoryData(
  slug: string
): Promise<{ category: ServiceCategory; services: ServiceWithArtisan[] }> {
  const [category, servicesRes] = await Promise.all([
    fetchCategoryBySlug(slug),
    api.get<ServiceWithArtisan[]>(`/api/v1/services?category_slug=${encodeURIComponent(slug)}`),
  ]);
  return { category, services: servicesRes.data };
}

export default async function ServiceCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string>>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);

  let category: ServiceCategory;
  let services: ServiceWithArtisan[];

  try {
    ({ category, services } = await getCategoryData(slug));
  } catch {
    notFound();
  }

  const media = getCategoryMedia(category.slug, category.name);
  const verifiedCount = new Set(
    services
      .filter((s) => s.artisan_profiles?.verification_status === 'verified')
      .map((s) => s.artisan_profiles?.id)
  ).size;

  return (
    <MarketplaceProtectedGuard
      title={category.name}
      subtitle={category.description ?? `Explore ${category.name.toLowerCase()} providers across Jalingo and Nigeria`}
      headerActions={
        <Link
          href="/services"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
        >
          <ArrowLeftIcon size={14} />
          <span>All Categories</span>
        </Link>
      }
    >
      <div className="space-y-8">
        {/* Category Header Summary */}
        <Card padding="lg">
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
            <div className="md:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center gap-4 text-sm text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <BriefcaseIcon size={16} className="text-brand" />
                  <span>
                    {services.length} active service{services.length !== 1 ? 's' : ''} listed
                  </span>
                </span>
                {verifiedCount > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheckIcon size={16} className="text-brand" />
                    <span>
                      {verifiedCount} verified artisan{verifiedCount !== 1 ? 's' : ''}
                    </span>
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                Compare service pricing models and send structured inquiries directly to active
                providers. Job payments are agreed and settled directly between you and the
                provider outside HandyNG.
              </p>
            </div>

            <div className="md:col-span-4">
              <ImagePlaceholder
                src={media.src}
                alt={media.alt}
                label={media.label}
                aspectRatio="4:3"
                rounded="xl"
                icon={<WrenchIcon size={28} className="text-brand/70" />}
              />
            </div>
          </div>
        </Card>

        {/* Artisan Service Samples */}
        {media.samples.length > 0 && (
          <div>
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-ink">Service Work Examples</h2>
                <p className="text-xs sm:text-sm text-ink-secondary">
                  Representative examples of {category.name.toLowerCase()} work covered under this category.
                </p>
              </div>
              <span className="text-xs font-medium text-ink-muted">
                {media.samples.length} sample{media.samples.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {media.samples.map((sample) => (
                <div
                  key={sample.src}
                  className="overflow-hidden rounded-2xl border border-line bg-surface p-3 shadow-card"
                >
                  <ImagePlaceholder
                    src={sample.src}
                    alt={sample.alt}
                    aspectRatio="4:3"
                    rounded="xl"
                  />
                  <p className="mt-2.5 px-1 text-xs sm:text-sm font-medium text-ink">
                    {sample.caption}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category Service Listings */}
        <CategoryDetailClient
          categorySlug={category.slug}
          categoryName={category.name}
          services={services}
          initialLocation={sp.location ?? ''}
        />
      </div>
    </MarketplaceProtectedGuard>
  );
}
