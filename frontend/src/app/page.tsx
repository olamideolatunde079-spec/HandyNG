import Link from 'next/link';
import { fetchCategories } from '@/services/categories';
import { fetchArtisans, ArtisanListItem } from '@/services/artisans';
import { ServiceCategory } from '@/types/database';
import { ApiRequestError } from '@/lib/api';
import { PublicLayout } from '@/components/layout';
import { Badge, Card, ImagePlaceholder } from '@/components/ui';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  BuildingIcon,
  CheckCircleIcon,
  ClipboardIcon,
  MapPinIcon,
  MegaphoneIcon,
  MessageSquareIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import { ArtisanCard, CategoryCarousel } from '@/components/discovery';
import { HERO_SAMPLE_IMAGES, TARABA_LOCATIONS } from '@/lib/categoryMedia';
import { getPublishedAdvertisements, getPublishedJobs } from '@/services/opportunities';

async function getHomepagePreviews(): Promise<{
  categories: ServiceCategory[];
  sampleArtisans: ArtisanListItem[];
}> {
  const [categoriesResult, verifiedResult] = await Promise.all([
    fetchCategories().catch((err) => {
      if (err instanceof ApiRequestError) {
        console.error('[home] Failed to load categories:', err.message);
      }
      return [] as ServiceCategory[];
    }),
    fetchArtisans({ verified: true, limit: 3 }).catch((err) => {
      if (err instanceof ApiRequestError) {
        console.error('[home] Failed to load sample artisans:', err.message);
      }
      return { items: [] as ArtisanListItem[], total: 0, page: 1, limit: 3, hasMore: false };
    }),
  ]);

  if (verifiedResult.items.length > 0) {
    return {
      categories: categoriesResult,
      sampleArtisans: verifiedResult.items.slice(0, 3),
    };
  }

  const fallback = await fetchArtisans({ limit: 3 }).catch(() => ({
    items: [] as ArtisanListItem[],
    total: 0,
    page: 1,
    limit: 3,
    hasMore: false,
  }));

  return {
    categories: categoriesResult,
    sampleArtisans: fallback.items.slice(0, 3),
  };
}

const PLATFORM_PILLARS = [
  {
    icon: SearchIcon,
    title: 'Find Local Services',
    summary:
      'Discover skilled plumbers, electricians, tailors, solar installers, and technicians across Jalingo and Taraba. Negotiate scope and settle directly with the provider.',
    ctaLabel: 'Browse Services',
    href: '/services',
  },
  {
    icon: WrenchIcon,
    title: 'Offer Your Trade (0% Job Commission)',
    summary:
      'Start with a 1-Month New Provider Trial, then choose Basic (₦1,000/mo) or Featured (₦3,000/mo). Keep 100% of every job payment settled directly with customers.',
    ctaLabel: 'Join as an Artisan',
    href: '/register',
  },
  {
    icon: BriefcaseIcon,
    title: 'Jobs & Local Hiring',
    summary:
      'Job seekers browse vacancies free and can showcase a skills profile. Employers post moderated openings to hire dependable hands across Taraba LGAs.',
    ctaLabel: 'Explore Employment',
    href: '/hire',
  },
  {
    icon: MegaphoneIcon,
    title: 'Business Advertising',
    summary:
      'Hardware shops, solar distributors, and material depots promote verified stores across HandyNG with transparent Basic (₦7k), Featured (₦15k), and Spotlight (₦30k) packages.',
    ctaLabel: 'Advertise a Business',
    href: '/business',
  },
];

const CUSTOMER_STEPS = [
  {
    title: 'Sign in and search by trade or LGA',
    description:
      'Browse active service categories or filter artisans in Jalingo, Wukari, Bali, or across Nigeria.',
  },
  {
    title: 'Compare verified profiles',
    description:
      'Review bios, pricing models, service coverage areas, verification badges, and customer ratings.',
  },
  {
    title: 'Send a service inquiry & agree terms',
    description:
      'Describe your task, negotiate price and timeline in the workspace, and confirm an agreement.',
  },
  {
    title: 'Settle directly & leave a review',
    description:
      'Pay your artisan directly on your agreed terms outside HandyNG, then rate completed work.',
  },
];

const ARTISAN_STEPS = [
  {
    title: 'Activate Offer Services on one account',
    description:
      'Use one unified HandyNG account to enable your Artisan Studio without creating separate logins.',
  },
  {
    title: 'Start with a 1-Month Free Provider Trial',
    description:
      'Eligible new providers publish services right away with clear trial start and expiry dates.',
  },
  {
    title: 'Verify identity & list your trades',
    description:
      'Submit identity details for admin review and publish clear fixed, starting-from, or negotiable rates.',
  },
  {
    title: 'Keep 100% of your service earnings',
    description:
      'Customers pay you directly—no commission deductions, no payouts held back. Renew monthly or upgrade to Featured.',
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: MapPinIcon,
    title: 'Taraba-First Local Discovery',
    description:
      'Built for Jalingo, Wukari, Zing, Takum, and Bali communities, with scalable support across Nigeria.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Verified Identity & Admin Moderation',
    description:
      'Artisan ID verification, job vacancy checks, and sponsored ad reviews help keep listings trustworthy.',
  },
  {
    icon: SparklesIcon,
    title: 'Direct Customer–Provider Settlement',
    description:
      'Zero service payment middlemen or commission cuts. Negotiate clearly on HandyNG and settle directly.',
  },
  {
    icon: UsersIcon,
    title: 'One Account, Multiple Capabilities',
    description:
      'Find services, offer trades, look for jobs, hire staff, or run business ads from one unified login.',
  },
  {
    icon: StarIcon,
    title: 'Reviews Tied to Real Inquiries',
    description:
      'Ratings and comments come from logged-in customers who requested and completed work with providers.',
  },
  {
    icon: MessageSquareIcon,
    title: 'Clear Pricing & Transparency',
    description:
      'Upfront pricing models for services and published platform packages for subscriptions and promotions.',
  },
];

export default async function HomePage() {
  const { categories, sampleArtisans } = await getHomepagePreviews();
  const { items: publishedJobs } = getPublishedJobs();
  const previewJobs = publishedJobs.slice(0, 2);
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
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-xl border border-brand-border bg-brand-light px-3.5 py-1.5 text-xs font-semibold text-brand">
                <MapPinIcon size={14} />
                <span>Launching in Jalingo &amp; Taraba State · Direct Settlement Marketplace</span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-5xl lg:text-[3.25rem] leading-[1.12]">
                Find Trusted Hands, Local Jobs &amp; Businesses in Taraba.
              </h1>

              <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
                HandyNG connects households and enterprises with skilled artisans, local job
                opportunities, and trusted suppliers. Connect, negotiate, and settle directly—zero
                commission on customer jobs.
              </p>

              {/* Search Bar → routes via login/services discovery */}
              <form
                action="/services"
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
                      aria-label="What service or trade are you looking for?"
                      placeholder="What service do you need? (e.g. Plumber, Solar, Tailor)"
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
                      aria-label="City or LGA"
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
                    Search Marketplace
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/register"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-hover transition-colors shadow-sm"
                >
                  <span>Create Free Account</span>
                  <ArrowRightIcon size={16} />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-brand-border bg-surface px-6 py-3 text-sm font-semibold text-brand hover:bg-brand-light transition-colors"
                >
                  <span>Sign In to Browse</span>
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
                      href={`/services/${sample.categorySlug}`}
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
                  <div className="rounded-xl border border-line bg-canvas p-3.5">
                    <p className="text-xs font-medium text-ink-muted">Artisan Fee Model</p>
                    <p className="mt-1 text-sm font-semibold text-brand">
                      1-Mo Trial · 0% Commission
                    </p>
                  </div>
                  <div className="rounded-xl border border-line bg-canvas p-3.5">
                    <p className="text-xs font-medium text-ink-muted">Launch Hub</p>
                    <p className="mt-1 text-sm font-semibold text-ink">Jalingo, Taraba</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Four Core Marketplace Pillars ─────────────────────── */}
      <section className="bg-surface border-b border-line py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              One Account. Four Ways HandyNG Works for Taraba.
            </h2>
            <p className="mt-2 text-sm sm:text-base text-ink-secondary">
              HandyNG is a focused local discovery, recruitment, and business advertising platform—not
              a social network or payment escrow middleman.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORM_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.title} padding="md" className="flex h-full flex-col gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
                    <Icon size={18} />
                  </span>
                  <h3 className="text-base font-semibold text-ink">{pillar.title}</h3>
                  <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed flex-1">
                    {pillar.summary}
                  </p>
                  <Link
                    href={pillar.href}
                    className="inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-brand hover:underline"
                  >
                    <span>{pillar.ctaLabel}</span>
                    <ArrowRightIcon size={13} />
                  </Link>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Curated Sample Previews ───────────────────────────── */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Badge variant="primary" size="sm">
                Curated Preview · Sign in for Full Directory
              </Badge>
              <h2 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">
                Sample Providers, Vacancies &amp; Local Businesses
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Create an account or sign in to view full artisan portfolios, phone contacts, and all
                Taraba job vacancies.
              </p>
            </div>
            <Link
              href="/artisans"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline whitespace-nowrap"
            >
              <span>Unlock Full Directory</span>
              <ArrowRightIcon size={15} />
            </Link>
          </div>

          {sampleArtisans.length > 0 && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {sampleArtisans.map((artisan) => (
                <ArtisanCard key={artisan.id} artisan={artisan} />
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Sample Job Previews */}
            <Card padding="md" className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <BriefcaseIcon size={18} className="text-brand" />
                  <h3 className="text-base font-semibold text-ink">Sample Jalingo Job Openings</h3>
                </div>
                <Link href="/jobs" className="text-xs font-semibold text-brand hover:underline">
                  View all jobs
                </Link>
              </div>
              <div className="space-y-3">
                {previewJobs.map((job) => (
                  <div
                    key={job.id}
                    className="rounded-xl border border-line bg-canvas p-3.5 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">{job.title}</p>
                      <p className="text-xs text-ink-secondary truncate">
                        {job.employer_name} · {job.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-semibold text-brand tabular-nums">
                        {job.salary_range}
                      </span>
                      <Link
                        href={`/jobs/${job.id}`}
                        className="rounded-lg border border-line-strong bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:border-brand-border"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Sample Business Ads */}
            <Card padding="md" className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <BuildingIcon size={18} className="text-brand" />
                  <h3 className="text-base font-semibold text-ink">Featured Local Suppliers</h3>
                </div>
                <Link href="/business" className="text-xs font-semibold text-brand hover:underline">
                  Promote your business
                </Link>
              </div>
              <div className="space-y-3">
                {previewAds.map((ad) => (
                  <div
                    key={ad.id}
                    className="rounded-xl border border-brand-border/70 bg-brand-subtle/40 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="info" size="sm">
                        {ad.visibility_tier === 'spotlight' ? 'Top Spotlight' : 'Sponsored'}
                      </Badge>
                      <span className="text-xs text-ink-muted">{ad.target_location}</span>
                    </div>
                    <p className="text-sm font-semibold text-ink">{ad.business_name} — {ad.title}</p>
                    <p className="text-xs text-ink-secondary line-clamp-2">{ad.headline}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ── Service Categories Carousel Section ──────────────── */}
      <section className="border-t border-line bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <CategoryCarousel categories={categories} />
        </div>
      </section>

      {/* ── How HandyNG Works Preview ────────────────────────── */}
      <section className="border-t border-line bg-canvas py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">How HandyNG Works</h2>
            <p className="mt-2 text-sm sm:text-base text-ink-secondary">
              Direct connections and transparent agreements—without commission deductions on your work.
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
                  <p className="text-xs text-ink-muted">Find. Trust. Settle Directly.</p>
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
                  <p className="text-xs text-ink-muted">
                    1-Month Free Trial · Keep 100% of Job Earnings
                  </p>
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
      <section className="border-t border-line bg-surface py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">Why Choose HandyNG</h2>
            <p className="mt-2 text-sm sm:text-base text-ink-secondary">
              Purpose-built for Taraba tradespeople, households, job seekers, and local businesses.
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
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-white">
                <CheckCircleIcon size={14} />
                <span>Serving Jalingo, Wukari, Bali, Zing &amp; all across Nigeria</span>
              </div>
              <h2 className="mt-4 text-2xl font-bold sm:text-4xl tracking-tight">
                Ready to connect directly with trusted local hands?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed">
                Create one free HandyNG account to browse services, start your 1-month Artisan Trial,
                explore job openings, or promote your local business.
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
