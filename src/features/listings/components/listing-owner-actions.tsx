'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Clock, Edit3, Trash2, RotateCcw } from 'lucide-react';
import { updateListingStatus, deleteListing } from '../actions';
import type { Database } from '@/types/database.types';

type ListingStatus = Database['public']['Enums']['listing_status'];

interface ListingOwnerActionsProps {
  listingId: string;
  currentStatus: ListingStatus;
}

export function ListingOwnerActions({ listingId, currentStatus }: ListingOwnerActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleStatusChange = async (nextStatus: ListingStatus) => {
    setLoading(nextStatus);
    setFeedback(null);
    const res = await updateListingStatus(listingId, nextStatus);
    setLoading(null);
    if (res.success) {
      setFeedback(
        nextStatus === 'COMPLETED'
          ? 'Marked as Completed! Sustainability impact has been recorded.'
          : `Status updated to ${nextStatus}.`
      );
      router.refresh();
    } else {
      setFeedback(res.error || 'Failed to update status.');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to permanently delete this listing?')) return;
    setLoading('DELETE');
    const res = await deleteListing(listingId);
    if (res.success) {
      router.push('/listings/mine');
    } else {
      setLoading(null);
      setFeedback(res.error || 'Failed to delete listing.');
    }
  };

  return (
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm">Manage Your Listing</h3>
          <p className="text-xs text-muted-foreground">
            Current status: <span className="font-semibold text-foreground">{currentStatus}</span>
          </p>
        </div>
        <Link
          href={`/listings/${listingId}/edit`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-card border border-border rounded-lg hover:bg-muted transition-colors"
        >
          <Edit3 className="w-3.5 h-3.5" />
          Edit
        </Link>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          {feedback}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-2.5">
        {currentStatus !== 'COMPLETED' && (
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => handleStatusChange('COMPLETED')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-mint to-primary-emerald rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <CheckCircle2 className="w-4 h-4" />
            {loading === 'COMPLETED' ? 'Completing...' : 'Mark as Completed'}
          </button>
        )}

        {currentStatus === 'AVAILABLE' && (
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => handleStatusChange('RESERVED')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-amber-100 text-amber-900 rounded-lg hover:bg-amber-200 disabled:opacity-50 transition-colors"
          >
            <Clock className="w-4 h-4" />
            {loading === 'RESERVED' ? 'Updating...' : 'Mark as Reserved'}
          </button>
        )}

        {(currentStatus === 'RESERVED' || currentStatus === 'ARCHIVED') && (
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => handleStatusChange('AVAILABLE')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-card border border-border rounded-lg hover:bg-muted disabled:opacity-50 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            {loading === 'AVAILABLE' ? 'Updating...' : 'Make Available Again'}
          </button>
        )}
      </div>

      <button
        type="button"
        disabled={loading !== null}
        onClick={handleDelete}
        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
      >
        <Trash2 className="w-3.5 h-3.5" />
        {loading === 'DELETE' ? 'Deleting...' : 'Delete Listing'}
      </button>
    </div>
  );
}
