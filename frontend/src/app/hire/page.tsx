import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicLayout } from '@/components/layout';
import { Card } from '@/components/ui';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  MapPinIcon,
  ShieldCheckIcon,
  UsersIcon,
} from '@/components/ui/Icons';

export const metadata: Metadata = {
  title: 'Hire Workers & Technicians',
  description:
    'Post local skilled trade and workshop job vacancies across Jalingo, Taraba State, and Nigeria on HandyNG.',
};

export default function PublicHirePage() {
  return (
    <PublicLayout>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-14">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
            <UsersIcon size={13} />
            <span>Hiring &amp; Local Employment</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Hire Skilled Workers in Jalingo &amp; Taraba State
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ink-secondary leading-relaxed">
            Whether you run a workshop, construction site, clinic, or household looking for
            dependable hands, submit structured job vacancies for HandyNG moderation and connect
            directly with local applicants.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/dashboard/hire"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
            >
              <span>Post a Job Vacancy</span>
              <ArrowRightIcon size={16} />
            </Link>
            <Link
              href="/jobs"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-canvas transition-colors"
            >
              <BriefcaseIcon size={16} className="text-brand" />
              <span>View Active Vacancies</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Card padding="md" className="space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <CheckCircleIcon size={20} />
            </div>
            <h2 className="text-base font-semibold text-ink">No Incorporation Needed</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Independent workshops, project supervisors, retail shops, and homeowners can all
              submit job openings using one standard HandyNG account.
            </p>
          </Card>

          <Card padding="md" className="space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <ShieldCheckIcon size={20} />
            </div>
            <h2 className="text-base font-semibold text-ink">Admin-Moderated Board</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Every vacancy submission is reviewed by HandyNG administrators before publication to
              keep listings accurate and safe for local job seekers.
            </p>
          </Card>

          <Card padding="md" className="space-y-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <MapPinIcon size={20} />
            </div>
            <h2 className="text-base font-semibold text-ink">Direct Candidate Contact</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Publish your preferred call hours, workshop address, or email instructions so
              qualified workers in Jalingo and Wukari reach you directly.
            </p>
          </Card>
        </div>
      </section>
    </PublicLayout>
  );
}
