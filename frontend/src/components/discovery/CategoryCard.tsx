import Link from 'next/link';
import { ServiceCategory } from '@/types/database';
import Card from '@/components/ui/Card';
import ImagePlaceholder from '@/components/ui/ImagePlaceholder';
import { ArrowRightIcon, WrenchIcon } from '@/components/ui/Icons';
import { getCategoryMedia } from '@/lib/categoryMedia';

export interface CategoryCardProps {
  category: ServiceCategory;
  locationQuery?: string;
}

export default function CategoryCard({ category, locationQuery }: CategoryCardProps) {
  const media = getCategoryMedia(category.slug, category.name);
  const href = locationQuery?.trim()
    ? `/services/${category.slug}?location=${encodeURIComponent(locationQuery.trim())}`
    : `/services/${category.slug}`;

  return (
    <Link href={href} className="group block h-full focus:outline-none">
      <Card
        interactive
        padding="none"
        className="flex h-full flex-col overflow-hidden group-focus-visible:ring-2 group-focus-visible:ring-brand"
      >
        <div className="p-3 pb-0">
          <ImagePlaceholder
            src={media.src}
            alt={media.alt}
            label={media.label}
            aspectRatio="4:3"
            rounded="xl"
            icon={<WrenchIcon size={24} className="text-brand/70" />}
          />
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <h3 className="text-base font-semibold text-ink group-hover:text-brand transition-colors">
            {category.name}
          </h3>
          {category.description && (
            <p className="mt-1.5 text-xs sm:text-sm text-ink-secondary leading-relaxed line-clamp-2">
              {category.description}
            </p>
          )}
          <div className="mt-auto pt-4 flex items-center justify-between text-xs font-semibold text-brand">
            <span>View Services</span>
            <ArrowRightIcon
              size={15}
              className="transition-transform duration-150 group-hover:translate-x-0.5"
            />
          </div>
        </div>
      </Card>
    </Link>
  );
}
