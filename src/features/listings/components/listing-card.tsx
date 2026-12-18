'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { MapPin, Tag, ArrowLeftRight, CheckCircle2 } from 'lucide-react';
import { formatEgp } from '@/lib/utils';
import { cardHoverProps } from '@/lib/animations';
import type { Database } from '@/types/database.types';

export type ListingWithRelations = Database['public']['Tables']['listings']['Row'] & {
  profiles: {
    full_name: string;
    university_email: string;
    is_verified?: boolean;
  } | null;
  categories: {
    name: string;
    slug: string;
  } | null;
};

interface ListingCardProps {
  listing: ListingWithRelations;
}

const CONDITION_COLORS: Record<string, string> = {
  NEW: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  LIKE_NEW: 'bg-blue-50 text-blue-700 border border-blue-200',
  GOOD: 'bg-amber-50 text-amber-800 border border-amber-200',
  USED: 'bg-slate-100 text-slate-700 border border-slate-200',
};

const TYPE_BADGES: Record<string, { label: string; color: string }> = {
  SELL: { label: 'For Sale', color: 'bg-slate-900 text-white shadow-sm' },
  DONATE: { label: 'Free', color: 'bg-emerald-600 text-white shadow-sm' },
  SWAP: { label: 'Swap', color: 'bg-blue-600 text-white shadow-sm' },
};

export function ListingCard({ listing }: ListingCardProps) {
  const coverImage = listing.images?.[0] || '/placeholder-image.svg';
  const typeBadge = TYPE_BADGES[listing.listing_type] || TYPE_BADGES.SELL;
  const conditionColor = CONDITION_COLORS[listing.condition] || CONDITION_COLORS.GOOD;

  return (
    <Link href={`/listings/${listing.id}`} className="block h-full">
      <motion.div
        className="group relative h-full flex flex-col bg-card border border-border rounded-xl overflow-hidden hover:shadow-lg transition-shadow duration-200"
        {...cardHoverProps}
      >
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-muted">
          <motion.img
            src={coverImage}
            alt={listing.title}
            className="w-full h-full object-cover"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3 }}
          />

          {/* Type Badge */}
          <div
            className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold ${typeBadge.color}`}
          >
            {typeBadge.label}
          </div>

          {/* Condition Badge */}
          <div
            className={`absolute top-3 right-3 px-2 py-0.5 rounded-md text-xs font-medium ${conditionColor}`}
          >
            {listing.condition.replace('_', ' ')}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            {/* Title */}
            <h3 className="font-semibold text-base line-clamp-2 group-hover:text-primary-emerald transition-colors">
              {listing.title}
            </h3>

            {/* Category */}
            {listing.categories && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Tag className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{listing.categories.name}</span>
              </div>
            )}

            {/* Price or Dual-View Swap Callout */}
            <div className="pt-1">
              {listing.listing_type === 'SELL' && (
                <div className="text-xl font-bold text-foreground">
                  {formatEgp(listing.price)}
                </div>
              )}
              {listing.listing_type === 'DONATE' && (
                <div className="text-lg font-bold text-emerald-600">Free Donation</div>
              )}
              {listing.listing_type === 'SWAP' && (
                <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-100 text-xs">
                  <div className="flex items-center gap-1 font-semibold text-blue-800 mb-0.5">
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    Looking for:
                  </div>
                  <p className="text-blue-700 line-clamp-2">
                    {listing.swap_preference || 'Open to campus trade offers'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer: Location + Seller */}
          <div className="pt-2.5 border-t border-border space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-primary-emerald" />
              <span className="truncate">{listing.campus_spot}</span>
            </div>
            {listing.profiles && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span className="truncate">{listing.profiles.full_name}</span>
                {listing.profiles.is_verified && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-primary-emerald flex-shrink-0" />
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
