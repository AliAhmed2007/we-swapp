import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, MapPin, Tag, Eye, CheckCircle2, Calendar } from 'lucide-react';
import { getListing } from '@/features/listings/actions';
import { getUser } from '@/features/auth/actions';
import { ContactButtons } from '@/features/chat/components/contact-buttons';
import { ListingGallery } from '@/features/listings/components/listing-gallery';
import { ListingOwnerActions } from '@/features/listings/components/listing-owner-actions';
import { ReportListingButton } from '@/features/listings/components/report-listing-button';
import { formatRelativeTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const CONDITION_LABELS: Record<string, string> = {
  NEW: 'Brand New',
  LIKE_NEW: 'Like New',
  GOOD: 'Good',
  USED: 'Used',
};

const STATUS_BADGES: Record<string, { label: string; style: string }> = {
  AVAILABLE: { label: 'Available', style: 'bg-emerald-100 text-emerald-800' },
  RESERVED: { label: 'Reserved', style: 'bg-amber-100 text-amber-800' },
  COMPLETED: { label: 'Completed', style: 'bg-blue-100 text-blue-800' },
  ARCHIVED: { label: 'Archived', style: 'bg-slate-200 text-slate-700' },
};

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [{ listing, error }, user] = await Promise.all([getListing(id), getUser()]);

  if (error || !listing) {
    notFound();
  }

  const isOwner = user?.id === listing.user_id;
  const statusInfo = STATUS_BADGES[listing.status || 'AVAILABLE'] || STATUS_BADGES.AVAILABLE;

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="max-w-6xl mx-auto">
        <Link
          href="/browse"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Browse
        </Link>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-10">
          {/* Interactive Image Gallery */}
          <ListingGallery images={listing.images || []} title={listing.title} />

          {/* Details */}
          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {listing.listing_type === 'SELL' && (
                  <span className="px-3 py-1 bg-slate-900 text-white text-xs font-semibold rounded-full">
                    For Sale
                  </span>
                )}
                {listing.listing_type === 'DONATE' && (
                  <span className="px-3 py-1 bg-emerald-600 text-white text-xs font-semibold rounded-full">
                    🎁 Free Donation
                  </span>
                )}
                {listing.listing_type === 'SWAP' && (
                  <span className="px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full">
                    🔁 Swap Only
                  </span>
                )}
                <span className="px-3 py-1 bg-muted text-foreground text-xs font-medium rounded-full">
                  {CONDITION_LABELS[listing.condition] || listing.condition}
                </span>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${statusInfo.style}`}>
                  {statusInfo.label}
                </span>
              </div>

              <h1 className="text-3xl font-bold mb-3">{listing.title}</h1>

              {listing.listing_type === 'SELL' && (
                <div className="text-4xl font-bold text-foreground">
                  ${Number(listing.price || 0).toFixed(2)}
                </div>
              )}
              {listing.listing_type === 'DONATE' && (
                <div className="text-3xl font-bold text-emerald-600">Free to Good Home</div>
              )}
              {listing.listing_type === 'SWAP' && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-900 mb-1">
                    Looking to swap for
                  </p>
                  <p className="text-blue-800 font-medium">
                    {listing.swap_preference || 'Open to campus trade offers'}
                  </p>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <h2 className="text-base font-semibold mb-2">Description</h2>
              <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {listing.description}
              </p>
            </div>

            {/* Metadata */}
            <div className="border-y border-border py-4 grid sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2.5">
                <Tag className="w-4 h-4 text-primary-emerald flex-shrink-0" />
                <span>
                  <span className="text-muted-foreground">Category:</span>{' '}
                  <strong className="font-medium">{listing.categories?.name}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-primary-emerald flex-shrink-0" />
                <span>
                  <span className="text-muted-foreground">Pickup:</span>{' '}
                  <strong className="font-medium">{listing.campus_spot}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Eye className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="text-muted-foreground">
                  {(listing.views_count || 0) + 1} views
                </span>
              </div>
              {listing.created_at && (
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-muted-foreground">
                    Listed {formatRelativeTime(listing.created_at)}
                  </span>
                </div>
              )}
            </div>

            {/* Seller Card */}
            {listing.profiles && (
              <div className="bg-muted/60 border border-border rounded-xl p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-0.5">Listed by</p>
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold">{listing.profiles.full_name}</p>
                    {listing.profiles.is_verified && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium bg-emerald-100 text-emerald-800 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified Student
                      </span>
                    )}
                  </div>
                  {listing.profiles.campus_location && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      📍 {listing.profiles.campus_location}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Owner Management OR Buyer Contact */}
            {isOwner ? (
              <ListingOwnerActions
                listingId={listing.id}
                currentStatus={listing.status || 'AVAILABLE'}
              />
            ) : listing.status === 'AVAILABLE' || listing.status === 'RESERVED' ? (
              <div className="space-y-4">
                <ContactButtons
                  listingId={listing.id}
                  sellerId={listing.user_id}
                  sellerPhone={listing.profiles?.phone_number || null}
                  listingTitle={listing.title}
                  campusSpot={listing.campus_spot}
                  isAuthenticated={Boolean(user)}
                />
                <div className="flex justify-end">
                  <ReportListingButton listingId={listing.id} />
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-muted border border-border text-sm text-muted-foreground text-center">
                This listing is marked as <strong>{listing.status}</strong> and is no longer accepting inquiries.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
