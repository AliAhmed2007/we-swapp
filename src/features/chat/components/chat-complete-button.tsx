'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { markListingCompleted } from '@/features/listings/actions';

interface ChatCompleteButtonProps {
  listingId: string;
  currentStatus: string;
}

export function ChatCompleteButton({ listingId, currentStatus }: ChatCompleteButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(currentStatus === 'COMPLETED');

  if (done) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-100 text-emerald-800 rounded-lg">
        <CheckCircle2 className="w-4 h-4" />
        Exchange Completed
      </span>
    );
  }

  const handleComplete = async () => {
    if (!confirm('Mark this exchange as completed? This will record the sustainability impact on the campus dashboard!')) {
      return;
    }
    setLoading(true);
    const res = await markListingCompleted(listingId);
    setLoading(false);
    if (res.success) {
      setDone(true);
      router.refresh();
    }
  };

  return (
    <button
      type="button"
      onClick={handleComplete}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-primary-mint to-primary-emerald rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity shadow-sm"
    >
      <CheckCircle2 className="w-4 h-4" />
      {loading ? 'Completing...' : 'Mark as Completed'}
    </button>
  );
}
