import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { fetchCategories, fetchCategoryBySlug } from '@/services/categories';
import { api } from '@/lib/api';
import { ServiceCategory } from '@/types/database';
import { PublicLayout } from '@/components/layout';
import { ImagePlaceholder } from '@/components/ui';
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
    <PublicLayout>
      {/* Category Header */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-sm text-ink-muted">
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 font-medium text-ink-secondary hover:text-brand transition-colors"
            >
              <ArrowLeftIcon size={15} />
              <span>All Services</span>
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-ink">{category.name}</span>
          </nav>

          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
            <div className="md:col-span-8">
              <span className="inline-block rounded-full border border-brand-border bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
                Service Category
              </span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {category.name}
              </h1>
              {category.description && (
                <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-ink-secondary leading-relaxed">
                  {category.description}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-ink-secondary">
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
        </div>
      </section>

      {/* Artisan Service Samples */}
      {media.samples.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-ink">Artisan Service Samples</h2>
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
        </section>
      )}

      {/* Category Service Listings */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <CategoryDetailClient
          categorySlug={category.slug}
          categoryName={category.name}
          services={services}
          initialLocation={sp.location ?? ''}
        />
      </section>
    </PublicLayout>
  );
}
