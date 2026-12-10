import Link from 'next/link';
import { ArtisanListItem } from '@/services/artisans';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  MapPinIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
} from '@/components/ui/Icons';
import { getInitials } from '@/lib/categoryMedia';

export interface ArtisanCardProps {
  artisan: ArtisanListItem;
}

export default function ArtisanCard({ artisan }: ArtisanCardProps) {
  const fullName = `${artisan.profiles?.first_name ?? ''} ${artisan.profiles?.last_name ?? ''}`.trim();
  const displayName = artisan.business_name?.trim() || fullName || 'HandyNG Artisan';
  const showPersonalSubtitle =
    Boolean(artisan.business_name?.trim()) &&
    Boolean(fullName) &&
    artisan.business_name?.trim().toLowerCase() !== fullName.toLowerCase();

  const location = [artisan.profiles?.city, artisan.profiles?.state].filter(Boolean).join(', ');
  const isVerified = artisan.verification_status === 'verified';
  const isFeatured = artisan.is_featured_plan || artisan.visibility_status === 'featured';
  const promotedBadge = artisan.promoted_badge;
  const hasReviews = artisan.total_reviews > 0;
  const initials = getInitials(displayName);

  return (
    <Link href={`/artisans/${artisan.id}`} className="group block h-full focus:outline-none">
      <Card
        interactive
        padding="md"
        className={`flex h-full flex-col gap-4 group-focus-visible:ring-2 group-focus-visible:ring-brand ${
          isFeatured || promotedBadge ? 'border-brand-border/80' : ''
        }`}
      >
        {/* Initials Avatar + Identity (no profile photos rendered) */}
        <div className="flex items-start gap-3.5">
          <div
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-light text-sm font-bold text-brand"
          >
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-base font-semibold text-ink truncate group-hover:text-brand transition-colors">
                {displayName}
              </h3>
              {isVerified && (
                <Badge
                  variant="primary"
                  size="sm"
                  icon={<ShieldCheckIcon size={12} />}
                >
                  Verified
                </Badge>
              )}
              {promotedBadge && (
                <Badge variant="featured" size="sm" icon={<SparklesIcon size={11} />}>
                  {promotedBadge}
                </Badge>
              )}
              {!promotedBadge && isFeatured && (
                <Badge variant="featured" size="sm">
                  Featured
                </Badge>
              )}
            </div>

            {showPersonalSubtitle && (
              <p className="mt-0.5 text-xs text-ink-muted truncate">{fullName}</p>
            )}

            {location && (
              <p className="mt-1 flex items-center gap-1 text-xs text-ink-secondary">
                <MapPinIcon size={13} className="text-brand shrink-0" />
                <span className="truncate">{location}</span>
              </p>
            )}
          </div>
        </div>

        {/* Bio excerpt */}
        {artisan.bio ? (
          <p className="text-sm text-ink-secondary leading-relaxed line-clamp-2">{artisan.bio}</p>
        ) : (
          <p className="text-xs text-ink-muted italic">
            View profile to see listed services and areas covered.
          </p>
        )}

        {/* Genuine metrics + CTA */}
        <div className="mt-auto border-t border-line pt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
          <div className="flex flex-wrap items-center gap-3">
            {hasReviews ? (
              <span className="inline-flex items-center gap-1 font-medium text-ink">
                <StarIcon size={14} className="text-status-warning fill-status-warning" />
                <span>{Number(artisan.average_rating).toFixed(1)}</span>
                <span className="text-ink-muted font-normal">({artisan.total_reviews})</span>
              </span>
            ) : (
              <span className="text-ink-muted">No reviews yet</span>
            )}

            {artisan.years_experience != null && artisan.years_experience > 0 && (
              <span className="inline-flex items-center gap-1 text-ink-muted">
                <BriefcaseIcon size={13} />
                <span>
                  {artisan.years_experience} yr{artisan.years_experience !== 1 ? 's' : ''} exp
                </span>
              </span>
            )}

            {artisan.completed_jobs > 0 && (
              <span className="text-ink-muted">{artisan.completed_jobs} completed</span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 font-semibold text-brand">
            <span>View Profile</span>
            <ArrowRightIcon
              size={14}
              className="transition-transform duration-150 group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </Card>
    </Link>
  );
}
