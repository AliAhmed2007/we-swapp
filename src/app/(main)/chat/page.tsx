import Link from 'next/link';
import { MessageCircle, ChevronRight } from 'lucide-react';
import { getConversations } from '@/features/chat/actions';
import { formatEgp } from '@/lib/utils';
import { PageHero } from '@/components/ui/page-hero';

export const dynamic = 'force-dynamic';

export default async function ChatPage() {
  const { conversations, currentUserId } = await getConversations();

  return (
    <div>
      <PageHero
        badge="💬 Student Messaging"
        title="Campus Messages"
        description="Coordinate safe, verified campus meetups and direct peer-to-peer exchanges."
        variant="slate"
      />

      <div className="container mx-auto px-4 py-10">
        <div className="max-w-4xl mx-auto">
          {conversations.length === 0 ? (
            <div className="text-center py-16 bg-white border border-emerald-100 rounded-2xl shadow-sm">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 text-emerald-600/30" />
              <h3 className="text-xl font-bold mb-2">No messages yet</h3>
              <p className="text-muted-foreground mb-6">
                Browse campus listings and reach out to start a swap, purchase, or donation pickup.
              </p>
              <Link
                href="/browse"
                className="inline-block px-6 py-3 bg-gradient-to-r from-primary-mint to-primary-emerald text-white font-semibold rounded-xl hover:opacity-90 transition-opacity shadow-sm"
              >
                Browse Listings
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {conversations.map((conversation) => {
                const listing = conversation.listings;
                const isBuyer = conversation.buyer_id === currentUserId;
                const otherUser = isBuyer
                  ? conversation.seller?.full_name || 'Seller'
                  : conversation.buyer?.full_name || 'Student';
                const coverImage = listing?.images?.[0] || '/placeholder-image.svg';

                return (
                  <Link
                    key={conversation.id}
                    href={`/chat/${conversation.id}`}
                    className="block bg-white border border-emerald-100 rounded-2xl p-4 hover:shadow-md hover:border-emerald-300 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-muted flex-shrink-0 border border-border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={coverImage}
                          alt={listing?.title || 'Listing'}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h3 className="font-semibold truncate">
                            {listing?.title || 'Deleted Listing'}
                          </h3>
                          {listing?.status === 'COMPLETED' && (
                            <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded-full">
                              Completed
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">
                          with <span className="font-medium text-foreground">{otherUser}</span>
                        </p>
                        {listing && (
                          <div className="flex items-center gap-2 text-xs">
                            {listing.listing_type === 'SELL' && (
                              <span className="font-semibold text-foreground">
                                {formatEgp(listing.price)}
                              </span>
                            )}
                            {listing.listing_type === 'DONATE' && (
                              <span className="font-semibold text-emerald-600">Free Donation</span>
                            )}
                            {listing.listing_type === 'SWAP' && (
                              <span className="font-semibold text-blue-600">Swap</span>
                            )}
                          </div>
                        )}
                      </div>

                      <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
