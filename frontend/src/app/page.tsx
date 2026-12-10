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
import { ArtisanCard, CategoryCarousel } from '@/components/discovery';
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

  return (
    <PublicLayout>
      {/* ── Hero Section ─────────────────────────────────────── */}
      <section className="hero-bg-grid relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border border-brand-border/50 bg-brand-light/40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full border border-brand-border/40 bg-brand-subtle/70"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy & Search */}
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-5xl lg:text-[3.35rem] leading-[1.12]">
                Find Trusted Professionals for Every Job.
              </h1>

              <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
                Discover skilled plumbers, electricians, tailors, mechanics, and home service
                providers near you. Compare profiles, check verification status, and submit a
                service request in minutes after logging in.
              </p>

              {/* Search Bar */}
              <form
                action="/login"
                method="GET"
                className="rounded-2xl border border-line-strong bg-surface p-2.5 sm:p-3 shadow-elevated"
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
                      className="w-full min-h-[46px] rounded-xl border border-line bg-canvas/70 pl-10 pr-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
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
                      className="w-full min-h-[46px] rounded-xl border border-line bg-canvas/70 pl-10 pr-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
                    />
                    <datalist id="handyng-home-locations">
                      {TARABA_LOCATIONS.map((loc) => (
                        <option key={loc} value={loc} />
                      ))}
                    </datalist>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap shadow-sm"
                  >
                    Find a Service
                  </button>
                </div>
              </form>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/register"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-hover transition-colors shadow-sm"
                >
                  <span>Get Started</span>
                  <ArrowRightIcon size={16} />
                </Link>
                <Link
                  href="/how-it-works"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-brand-border bg-surface px-6 py-3 text-sm font-semibold text-brand hover:bg-brand-light transition-colors"
                >
                  <span>Explore How It Works</span>
                </Link>
              </div>
            </div>

            {/* Hero Visual Container */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-brand-border/80 bg-surface p-4 sm:p-5 shadow-elevated">
                <div className="grid grid-cols-2 gap-3">
                  {HERO_SAMPLE_IMAGES.map((sample) => (
                    <Link
                      key={sample.categorySlug}
                      href="/login"
                      className="group block overflow-hidden rounded-xl border border-line bg-surface p-2 transition-all hover:border-brand-border hover:shadow-card"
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
                    <p className="text-xs font-medium text-ink-muted">Launch Focus</p>
                    <p className="mt-1 text-sm font-semibold text-ink">Jalingo, Taraba</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Service Categories Carousel Section ──────────────── */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <CategoryCarousel categories={categories} />
        </div>
      </section>

      {/* ── How HandyNG Works Preview ────────────────────────── */}
      <section className="border-t border-line bg-surface py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">How HandyNG Works</h2>
            <p className="mt-2 text-sm sm:text-base text-ink-secondary">
              A straightforward process whether you need a skilled hand or want to offer your trade.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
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
      <section className="border-t border-line bg-canvas py-14 sm:py-20">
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

      {/* ── Final Registration CTA ───────────────────────────── */}
      <section className="bg-brand py-16 sm:py-20 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-white">
                <CheckCircleIcon size={14} />
                <span>Open for customers and skilled trades in Jalingo &amp; across Nigeria</span>
              </div>
              <h2 className="mt-4 text-2xl font-bold sm:text-4xl tracking-tight">
                Ready to find trusted hands or offer your skills?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed">
                Create your account in seconds to unlock the full HandyNG marketplace, submit service requests, or manage your provider studio.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/register"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-semibold text-brand hover:bg-brand-subtle transition-colors whitespace-nowrap shadow-md"
              >
                <span>Get Started</span>
                <ArrowRightIcon size={16} />
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-white/30 px-7 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Log In
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
