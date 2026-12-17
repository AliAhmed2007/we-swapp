'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle, Phone } from 'lucide-react';
import { startConversation } from '../actions';
import { getWhatsAppHandshakeUrl } from '@/lib/utils';

interface ContactButtonsProps {
  listingId: string;
  sellerId: string;
  sellerPhone: string | null;
  listingTitle: string;
  campusSpot: string;
  isAuthenticated: boolean;
}

export function ContactButtons({
  listingId,
  sellerId,
  sellerPhone,
  listingTitle,
  campusSpot,
  isAuthenticated,
}: ContactButtonsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStartChat() {
    if (!isAuthenticated) {
      router.push(`/login?redirectTo=/listings/${listingId}`);
      return;
    }

    setLoading(true);
    setError(null);
    const result = await startConversation(listingId, sellerId);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  function handleWhatsApp() {
    if (sellerPhone && sellerPhone.trim().length >= 7) {
      const url = getWhatsAppHandshakeUrl(sellerPhone, listingTitle, campusSpot);
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }

    const message = encodeURIComponent(
      `Hi! I'm interested in "${listingTitle}" on We-Swap. Can we meet at ${campusSpot}?`
    );
    window.open(`https://wa.me/?text=${message}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleStartChat}
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-primary-mint to-primary-emerald text-white font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity shadow-sm"
      >
        <MessageCircle className="w-5 h-5" />
        {loading ? 'Opening Chat...' : isAuthenticated ? 'Chat on We-Swap' : 'Sign In to Chat'}
      </button>

      <button
        type="button"
        onClick={handleWhatsApp}
        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-primary-emerald text-primary-emerald font-semibold rounded-xl hover:bg-primary-mint/10 transition-colors"
      >
        <Phone className="w-4 h-4" />
        {sellerPhone ? 'Open WhatsApp Handshake' : 'Share via WhatsApp'}
      </button>
    </div>
  );
}
