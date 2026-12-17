import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, MapPin } from 'lucide-react';
import { getConversation } from '@/features/chat/actions';
import { ChatWindow } from '@/features/chat/components/chat-window';
import { ChatCompleteButton } from '@/features/chat/components/chat-complete-button';
import { getUser } from '@/features/auth/actions';

export const dynamic = 'force-dynamic';

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [{ conversation, messages, error }, user] = await Promise.all([
    getConversation(id),
    getUser(),
  ]);

  if (error || !conversation || !user) {
    notFound();
  }

  const listing = conversation.listings;
  const otherUser =
    conversation.buyer_id === user.id ? conversation.seller : conversation.buyer;
  const isSeller = conversation.seller_id === user.id;

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/chat"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Messages
        </Link>

        {/* Pinned Listing Context Header */}
        {listing && (
          <div className="bg-card border border-border rounded-xl p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0 border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={listing.images?.[0] || '/placeholder-image.svg'}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <Link href={`/listings/${listing.id}`} className="hover:underline">
                  <h3 className="font-semibold truncate">{listing.title}</h3>
                </Link>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1">
                  {listing.listing_type === 'SELL' && (
                    <span className="font-semibold text-foreground">
                      ${Number(listing.price || 0).toFixed(2)}
                    </span>
                  )}
                  {listing.listing_type === 'DONATE' && (
                    <span className="font-semibold text-emerald-600">Free</span>
                  )}
                  {listing.listing_type === 'SWAP' && (
                    <span className="font-semibold text-blue-600">Swap</span>
                  )}
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-primary-emerald" />
                    {listing.campus_spot}
                  </span>
                </div>
              </div>
            </div>

            {isSeller && (
              <div className="flex-shrink-0">
                <ChatCompleteButton
                  listingId={listing.id}
                  currentStatus={listing.status || 'AVAILABLE'}
                />
              </div>
            )}
          </div>
        )}

        {/* Chat Header */}
        <div className="bg-card border border-border rounded-t-xl p-4">
          <h2 className="font-semibold">
            Chatting with {otherUser?.full_name || 'Student'}
          </h2>
          <p className="text-xs text-muted-foreground">
            {otherUser?.university_email}
          </p>
        </div>

        {/* Live Realtime Chat Window */}
        <ChatWindow
          conversationId={id}
          currentUserId={user.id}
          otherUserName={otherUser?.full_name || 'Student'}
          defaultCampusSpot={listing?.campus_spot}
          initialMessages={messages}
        />
      </div>
    </div>
  );
}
