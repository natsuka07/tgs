import { Link } from 'react-router-dom';
import { Flame, Star } from 'lucide-react';
import type { Stall } from '../types/api.ts';
import { categoryEmoji } from '../lib/format.ts';

export function StallCard({ stall }: { stall: Stall }) {
  const hasReviews = stall.reviewCount > 0;

  return (
    <Link
      to={`/stalls/${stall.id}`}
      className="flex h-full flex-col rounded-card border border-border bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:border-primary/50"
    >
      <div className="flex items-start gap-3">
        <span
          className="flex size-11 shrink-0 items-center justify-center rounded-control bg-primary/15 text-2xl"
          aria-hidden="true"
        >
          {categoryEmoji(stall.category)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="m-0 truncate text-[15px] font-bold leading-snug">{stall.name}</h2>
          <p className="m-0 truncate text-xs text-text-muted">
            {stall.location || 'Lokasi belum diisi'}
          </p>
        </div>
        {stall.isPopular ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/15 px-2.5 py-1 text-[11px] font-bold text-primary">
            <Flame className="size-3" aria-hidden="true" />
            Populer
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-sm">
        <span className="inline-flex items-center gap-0.5" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((index) => {
            const fill = hasReviews ? Math.min(1, Math.max(0, stall.avgRating - index)) : 0;

            return (
              <span key={index} className="relative block size-3.5">
                <Star className="absolute inset-0 size-3.5 fill-surface-muted text-surface-muted" />
                <span
                  className="absolute inset-y-0 left-0 overflow-hidden"
                  style={{ width: `${fill * 100}%` }}
                >
                  <Star className="size-3.5 max-w-none fill-star text-star" />
                </span>
              </span>
            );
          })}
        </span>
        <span className="font-bold">{hasReviews ? stall.avgRating.toFixed(1) : '–'}</span>
        <span className="text-xs text-text-muted">({stall.reviewCount} ulasan)</span>
      </div>

      {stall.description ? (
        <p className="mb-0 mt-3 line-clamp-2 text-[13px] text-text-muted">{stall.description}</p>
      ) : null}

      {stall.category ? (
        <div className="mt-auto pt-3">
          <span className="inline-flex rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-text-muted">
            {stall.category}
          </span>
        </div>
      ) : null}
    </Link>
  );
}
