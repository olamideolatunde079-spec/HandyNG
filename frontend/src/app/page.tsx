import Link from 'next/link';
import { fetchCategories } from '@/services/categories';
import { fetchArtisans, ArtisanListItem } from '@/services/artisans';
import { ServiceCategory } from '@/types/database';
import { ApiRequestError } from '@/lib/api';
import { PublicLayout } from '@/components/layout';
import {
  Badge,
  Card,
  EmptyState,
  ImagePlaceholder,
} from '@/components/ui';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  ClipboardIcon,
  MapPinIcon,
  MessageSquareIcon,
  SearchIcon,
  ShieldCheckIcon,
  StarIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import { ArtisanCard, CategoryCard } from '@/components/discovery';
import {
  getCategoryMedia,
  getInitials,
  HERO_SAMPLE_IMAGES,
  TARABA_LOCATIONS,
} from '@/lib/categoryMedia';
import {
  fetchFeaturedServices,
  getPublishedAdvertisements,
  getPublishedJobs,
} from '@/services/opportunities';
import type { ServiceWithArtisan } from '@/components/discovery/CategoryDetailClient';

async function getHomepageData(): Promise<{
  categories: ServiceCategory[];
  artisans: ArtisanListItem[];
  featuredServices: ServiceWithArtisan[];
  showingVerifiedOnly: boolean;
}> {
  const [categoriesResult, verifiedResult, featuredServices] = await Promise.all([
    fetchCategories().catch((err) => {
      if (err instanceof ApiRequestError) {
        console.error('[home] Failed to load categories:', err.message);
      }
      return [] as ServiceCategory[];
    }),
    fetchArtisans({ verified: true, limit: 6 }).catch((err) => {
      if (err instanceof ApiRequestError) {
        console.error('[home] Failed to load verified artisans:', err.message);
      }
      return { items: [] as ArtisanListItem[], total: 0, page: 1, limit: 6, hasMore: false };
    }),
    fetchFeaturedServices(6),
  ]);

  if (verifiedResult.items.length > 0) {
    return {
      categories: categoriesResult,
      artisans: verifiedResult.items,
      featuredServices,
      showingVerifiedOnly: true,
    };
  }

  // Fallback to all listed artisans if no verified artisans are returned yet
  const fallbackResult = await fetchArtisans({ limit: 6 }).catch(() => ({
    items: [] as ArtisanListItem[],
    total: 0,
    page: 1,
    limit: 6,
    hasMore: false,
  }));

  return {
    categories: categoriesResult,
    artisans: fallbackResult.items,
    featuredServices,
    showingVerifiedOnly: false,
  };
}

const CUSTOMER_STEPS = [
  {
    title: 'Search a service or location',
    description:
      'Browse service categories or filter artisans in Jalingo, Taraba State, or your city.',
  },
  {
    title: 'Compare artisan profiles',
    description:
      'Review bio, services offered, pricing model, coverage areas, and verification status.',
  },
  {
    title: 'Submit a service request',
    description:
      'Describe your job, enter your address and preferred date, and send the request directly.',
  },
  {
    title: 'Coordinate and get the job done',
    description:
      'Track when the artisan accepts, starts work, and completes the job from your dashboard.',
  },
  {
    title: 'Leave an honest review',
    description:
      'Share verified feedback after completion so other customers can choose with confidence.',
  },
];

const ARTISAN_STEPS = [
  {
    title: 'Create your artisan account',
    description:
      'Sign up as a service provider and choose your primary city and state of operation.',
  },
  {
    title: 'Set up your public profile',
    description:
      'Add your business name, bio, years of experience, and the neighbourhoods you serve.',
  },
  {
    title: 'Submit identity verification',
    description:
      'Upload your verification details for admin review to earn the Verified Artisan badge.',
  },
  {
    title: 'List your services clearly',
    description:
      'Publish the trades you offer with fixed, starting-from, negotiable, or inspection pricing.',
  },
  {
    title: 'Accept requests and grow',
    description:
      'Manage incoming customer requests in your dashboard and build a trusted local reputation.',
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: MapPinIcon,
    title: 'Taraba-First Local Discovery',
    description:
      'Designed initially for Jalingo and surrounding Taraba communities, with open search for cities across Nigeria.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Artisan Verification Workflow',
    description:
      'Artisans can submit identity documents for administrative review so Verified badges reflect real checks.',
  },
  {
    icon: ClipboardIcon,
    title: 'Structured Service Requests',
    description:
      'Customers provide clear job descriptions, locations, and preferred dates before work begins.',
  },
  {
    icon: StarIcon,
    title: 'Reviews Tied to Real Jobs',
    description:
      'Ratings and comments come from customers who completed a service request on the platform.',
  },
  {
    icon: MessageSquareIcon,
    title: 'Transparent Expectations',
    description:
      'Clear pricing types—fixed, starting from, negotiable, or after inspection—help avoid surprises.',
  },
];

export default async function HomePage() {
  const { categories, artisans, featuredServices, showingVerifiedOnly } =
    await getHomepageData();
  const { items: publishedJobs } = getPublishedJobs();
  const previewJobs = publishedJobs.slice(0, 3);
  const previewAds = getPublishedAdvertisements().slice(0, 2);

  const popularCategories = [...categories]
    .sort((a, b) => {
      const aHasPhoto = getCategoryMedia(a.slug).src ? 1 : 0;
      const bHasPhoto = getCategoryMedia(b.slug).src ? 1 : 0;
      return bHasPhoto - aHasPhoto;
    })
    .slice(0, 8);

  return (
    <PublicLayout>
      {/* ── Hero Section ─────────────────────────────────────── */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy & Search */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-light px-3.5 py-1.5 text-xs font-semibold text-brand">
                <MapPinIcon size={14} />
                <span>Launching in Jalingo, Taraba State &middot; Built for Nigeria</span>
              </div>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl leading-[1.15]">
                Find Trusted Professionals for Every Job.
              </h1>

              <p className="mt-3 text-base font-semibold text-brand">
                Connecting You to Trusted Hands &mdash; Find. Trust. Get It Done.
              </p>

              <p className="mt-3 max-w-2xl text-base text-ink-secondary leading-relaxed">
                Discover skilled plumbers, electricians, tailors, mechanics, and home service
                providers near you. Compare profiles, check verification status, and submit a
                service request in minutes.
              </p>

              {/* Search Bar */}
              <form
                action="/artisans"
                method="GET"
                className="mt-7 rounded-2xl border border-line bg-canvas p-2.5 sm:p-3"
              >
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <SearchIcon
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                    />
                    <input
                      type="text"
                      name="search"
                      aria-label="What service or artisan are you looking for?"
                      placeholder="What service do you need? (e.g. Plumber, Tailor)"
                      className="w-full min-h-[44px] rounded-xl border border-line bg-surface pl-10 pr-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                    />
                  </div>

                  <div className="relative flex-1 sm:max-w-[210px]">
                    <MapPinIcon
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
                    />
                    <input
                      type="text"
                      name="location"
                      list="handyng-home-locations"
                      aria-label="City or area"
                      placeholder="Location (e.g. Jalingo)"
                      className="w-full min-h-[44px] rounded-xl border border-line bg-surface pl-10 pr-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                    />
                    <datalist id="handyng-home-locations">
                      {TARABA_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc} />
                      ))}
                    </datalist>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
                  >
                    Find a Service
                  </button>
                </div>
              </form>

              {/* Hero CTAs */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href="/services"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
                >
                  <span>Browse All Services</span>
                  <ArrowRightIcon size={16} />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-brand-border bg-surface px-5 py-2.5 text-sm font-semibold text-brand hover:bg-brand-subtle transition-colors"
                >
                  <BriefcaseIcon size={16} />
                  <span>Become an Artisan</span>
                </Link>
              </div>
            </div>

            {/* Hero Visual Container — Real Artisan Service Samples */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-line bg-canvas p-4 sm:p-5">
                <div className="grid grid-cols-2 gap-3">
                  {HERO_SAMPLE_IMAGES.map((sample) => (
                    <Link
                      key={sample.categorySlug}
                      href={`/services/${sample.categorySlug}`}
                      className="group block overflow-hidden rounded-xl border border-line bg-surface p-2 transition-colors hover:border-brand-border"
                    >
                      <ImagePlaceholder
                        src={sample.src}
                        alt={sample.alt}
                        aspectRatio="4:3"
                        rounded="lg"
                      />
                      <p className="mt-2 truncate px-0.5 text-xs font-semibold text-ink group-hover:text-brand transition-colors">
                        {sample.caption}
                      </p>
                    </Link>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-line bg-surface p-3.5">
                    <p className="text-xs font-medium text-ink-muted">Service Coverage</p>
                    <p className="mt-1 text-sm font-semibold text-ink">
                      {categories.length > 0 ? `${categories.length} Trade Categories` : 'Local Trades'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-line bg-surface p-3.5">
                    <p className="text-xs font-medium text-ink-muted">Launch City</p>
                    <p className="mt-1 text-sm font-semibold text-ink">Jalingo, Taraba</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Popular Service Categories ───────────────────────── */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                Popular Service Categories
              </h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Explore everyday trades and skilled services available on HandyNG.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
            >
              <span>View all {categories.length > 0 ? categories.length : ''} categories</span>
              <ArrowRightIcon size={16} />
            </Link>
          </div>

          {popularCategories.length === 0 ? (
            <EmptyState
              icon={<WrenchIcon size={22} />}
              title="Service categories unavailable"
              description="We could not load the service categories right now. You can still browse artisans directly."
              actionLabel="Browse Artisans"
              actionHref="/artisans"
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {popularCategories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Featured Verified Artisans ───────────────────────── */}
      <section className="border-y border-line bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                  {showingVerifiedOnly ? 'Featured Verified Artisans' : 'Artisans on HandyNG'}
                </h2>
                {showingVerifiedOnly && (
                  <Badge variant="primary" size="sm" icon={<ShieldCheckIcon size={12} />}>
                    Verified
                  </Badge>
                )}
              </div>
              <p className="mt-1.5 text-sm text-ink-secondary">
                {showingVerifiedOnly
                  ? 'Artisans whose identity verification has been reviewed and approved.'
                  : 'Explore local service providers and view their services and coverage areas.'}
              </p>
            </div>
            <Link
              href="/artisans"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
            >
              <span>Explore artisan directory</span>
              <ArrowRightIcon size={16} />
            </Link>
          </div>

          {artisans.length === 0 ? (
            <EmptyState
              icon={<UsersIcon size={22} />}
              title="No artisans listed yet"
              description="Local service providers are currently onboarding in Jalingo and across Taraba State. Register as an artisan to get listed."
              actionLabel="Create an Account"
              actionHref="/register"
              secondaryLabel="Browse Services"
              secondaryHref="/services"
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {artisans.map((artisan) => (
                <ArtisanCard key={artisan.id} artisan={artisan} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Featured Services ────────────────────────────────── */}
      {featuredServices.length > 0 && (
        <section className="py-14 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-ink sm:text-3xl">Featured Services</h2>
                <p className="mt-1.5 text-sm text-ink-secondary">
                  Transparent service listings published by artisans with clear pricing expectations.
                </p>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
              >
                <span>Browse all services</span>
                <ArrowRightIcon size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {featuredServices.map((service) => {
                const artisan = service.artisan_profiles;
                const businessName = artisan?.business_name?.trim() || 'HandyNG Artisan';
                const priceDisplay =
                  service.price_from != null
                    ? service.price_to != null
                      ? `₦${Number(service.price_from).toLocaleString()} – ₦${Number(service.price_to).toLocaleString()}`
                      : `From ₦${Number(service.price_from).toLocaleString()}`
                    : service.pricing_type.replace(/_/g, ' ');

                return (
                  <Card key={service.id} padding="md" className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-light text-xs font-bold text-brand">
                          {getInitials(businessName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-ink">{businessName}</p>
                          <p className="text-xs text-ink-muted">
                            {artisan?.verification_status === 'verified'
                              ? 'Verified Artisan'
                              : 'Local Provider'}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-brand-subtle px-2.5 py-0.5 text-xs font-semibold text-brand tabular-nums">
                        {priceDisplay}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-ink">{service.name}</h3>
                      {service.description && (
                        <p className="mt-1 text-xs sm:text-sm text-ink-secondary line-clamp-2">
                          {service.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                      <Link
                        href={artisan ? `/artisans/${artisan.id}` : '/artisans'}
                        className="text-xs font-semibold text-ink-secondary hover:text-ink"
                      >
                        View provider
                      </Link>
                      <Link
                        href={
                          artisan
                            ? `/requests/new?artisan_id=${encodeURIComponent(artisan.id)}&service_id=${encodeURIComponent(service.id)}`
                            : '/requests/new'
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-hover"
                      >
                        <span>Request service</span>
                        <ArrowRightIcon size={13} />
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── Employment Opportunities Preview ─────────────────── */}
      <section className="border-t border-line bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                  Employment Opportunities
                </h2>
                <Badge variant="neutral" size="sm">
                  Demonstration preview
                </Badge>
              </div>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Direct-contact local vacancies across Jalingo and Taraba State, reviewed by HandyNG
                administrators before publication.
              </p>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
            >
              <span>Browse all job vacancies</span>
              <ArrowRightIcon size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {previewJobs.map((job) => (
              <Card key={job.id} padding="md" className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="primary" size="sm">
                    {job.employment_type}
                  </Badge>
                  <span className="text-xs font-medium text-ink-muted">{job.category}</span>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-ink">{job.title}</h3>
                  <p className="mt-0.5 text-xs font-medium text-ink-secondary">
                    {job.employer_name}
                  </p>
                </div>
                <p className="text-xs text-ink-secondary line-clamp-2">{job.description}</p>
                <div className="mt-auto space-y-2 border-t border-line pt-3 text-xs">
                  <p className="inline-flex items-center gap-1.5 text-ink-muted">
                    <MapPinIcon size={13} className="text-brand" />
                    <span>{job.location}</span>
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink tabular-nums">{job.salary_range}</span>
                    <Link
                      href={`/jobs/${job.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                    >
                      <span>Contact details</span>
                      <ArrowRightIcon size={13} />
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Business Advertising Preview ─────────────────────── */}
      <section className="border-t border-line bg-canvas py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" size="sm">
                  For Local Businesses
                </Badge>
                <Badge variant="neutral" size="sm">
                  Admin-moderated
                </Badge>
              </div>
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                Promote Tools, Supplies &amp; Local Stores
              </h2>
              <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                Hardware dealers, solar suppliers, and local workshops can submit sponsored listing
                requests to reach homeowners and tradespeople across Taraba State. Every
                advertisement goes through admin review and payment confirmation prior to publication.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/dashboard/business"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
                >
                  <span>Request Business Listing</span>
                  <ArrowRightIcon size={15} />
                </Link>
                <Link
                  href="/dashboard/hire"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-brand-subtle transition-colors"
                >
                  <span>Post a Job Vacancy</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {previewAds.map((ad) => (
                <Card key={ad.id} padding="md" className="flex flex-col gap-3 border-brand-border/60">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="primary" size="sm">
                      Sponsored Business Preview
                    </Badge>
                    <span className="text-xs text-ink-muted">{ad.target_location}</span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-brand">{ad.business_name}</p>
                    <h3 className="mt-0.5 text-base font-semibold text-ink">{ad.title}</h3>
                    <p className="mt-1 text-xs font-medium text-ink-secondary">{ad.headline}</p>
                  </div>
                  <p className="text-xs text-ink-secondary leading-relaxed">{ad.description}</p>
                  <div className="mt-auto border-t border-line pt-2.5 text-xs text-ink-muted">
                    Direct contact: <span className="font-medium text-ink">{ad.contact_phone}</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── How HandyNG Works ────────────────────────────────── */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">How HandyNG Works</h2>
            <p className="mt-2 text-sm sm:text-base text-ink-secondary">
              A straightforward process whether you need a skilled hand or offer a trade.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Customer Flow */}
            <Card padding="lg">
              <div className="flex items-center gap-3 border-b border-line pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
                  <SearchIcon size={18} />
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-ink">For Customers</h3>
                  <p className="text-xs text-ink-muted">Find. Trust. Get It Done.</p>
                </div>
              </div>
              <ol className="mt-5 space-y-4">
                {CUSTOMER_STEPS.map((step, index) => (
                  <li key={step.title} className="flex items-start gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">{step.title}</p>
                      <p className="mt-0.5 text-xs sm:text-sm text-ink-secondary leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>

            {/* Artisan Flow */}
            <Card padding="lg">
              <div className="flex items-center gap-3 border-b border-line pb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
                  <WrenchIcon size={18} />
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-ink">For Artisans</h3>
                  <p className="text-xs text-ink-muted">Build trust and reach local customers</p>
                </div>
              </div>
              <ol className="mt-5 space-y-4">
                {ARTISAN_STEPS.map((step, index) => (
                  <li key={step.title} className="flex items-start gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-light text-xs font-bold text-brand">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">{step.title}</p>
                      <p className="mt-0.5 text-xs sm:text-sm text-ink-secondary leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/how-it-works"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-brand-subtle hover:border-brand-border transition-colors"
            >
              <span>Read the full step-by-step guide</span>
              <ArrowRightIcon size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Why Choose HandyNG ───────────────────────────────── */}
      <section className="border-t border-line bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">Why Choose HandyNG</h2>
            <p className="mt-2 text-sm sm:text-base text-ink-secondary">
              Built around clarity, local relevance, and real accountability between customers and
              service providers.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} padding="md" className="flex flex-col gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
                    <Icon size={18} />
                  </span>
                  <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">{item.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Become an Artisan CTA ────────────────────────────── */}
      <section className="bg-brand py-14 sm:py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white">
                <CheckCircleIcon size={14} />
                <span>Open for skilled trades in Jalingo &amp; across Nigeria</span>
              </div>
              <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
                Are you a skilled artisan or technician?
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-white/85 leading-relaxed">
                Create your HandyNG profile, list your services with clear pricing, verify your
                identity, and start receiving service requests from customers near you.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/register"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-brand hover:bg-brand-subtle transition-colors whitespace-nowrap"
              >
                <span>Register as an Artisan</span>
                <ArrowRightIcon size={16} />
              </Link>
              <Link
                href="/artisans"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Find an Artisan
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
