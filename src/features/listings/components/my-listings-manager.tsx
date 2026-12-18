'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Clock, Edit3, Trash2, RotateCcw, Plus, Eye } from 'lucide-react';
import { formatEgp } from '@/lib/utils';
import { updateListingStatus, deleteListing } from '../actions';
import type { ListingWithRelations } from './listing-card';
import type { Database } from '@/types/database.types';

type ListingStatus = Database['public']['Enums']['listing_status'];

const STATUS_TABS: Array<{ value: 'ALL' | ListingStatus; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'RESERVED', label: 'Reserved' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'ARCHIVED', label: 'Archived' },
];

const STATUS_STYLES: Record<string, string> = {
  AVAILABLE: 'bg-emerald-100 text-emerald-800',
  RESERVED: 'bg-amber-100 text-amber-800',
  COMPLETED: 'bg-blue-100 text-blue-800',
  ARCHIVED: 'bg-slate-200 text-slate-700',
};

interface MyListingsManagerProps {
  initialListings: ListingWithRelations[];
}

export function MyListingsManager({ initialListings }: MyListingsManagerProps) {
  const router = useRouter();
  const [listings, setListings] = useState(initialListings);
  const [activeTab, setActiveTab] = useState<'ALL' | ListingStatus>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered =
    activeTab === 'ALL'
      ? listings
      : listings.filter((l) => (l.status || 'AVAILABLE') === activeTab);

  const handleStatus = async (id: string, status: ListingStatus) => {
    setBusyId(id);
    const res = await updateListingStatus(id, status);
    setBusyId(null);
    if (res.success) {
      setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      router.refresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently delete this listing?')) return;
    setBusyId(id);
    const res = await deleteListing(id);
    setBusyId(null);
    if (res.success) {
      setListings((prev) => prev.filter((l) => l.id !== id));
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const count =
              tab.value === 'ALL'
                ? listings.length
                : listings.filter((l) => (l.status || 'AVAILABLE') === tab.value).length;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.value
                    ? 'bg-slate-900 text-white'
                    : 'bg-muted hover:bg-muted/80 text-foreground'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        <Link
          href="/listings/create"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-primary-mint to-primary-emerald rounded-lg hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          New Listing
        </Link>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-14 bg-card border border-border rounded-2xl">
          <p className="text-muted-foreground mb-4">No listings in this status yet.</p>
          <Link
            href="/listings/create"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-mint to-primary-emerald rounded-lg"
          >
            <Plus className="w-4 h-4" />
            Post Your First Item
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const status = item.status || 'AVAILABLE';
            const isBusy = busyId === item.id;
            return (
              <div
                key={item.id}
                className="bg-card border border-border rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-4 shadow-sm"
              >
                <Link
                  href={`/listings/${item.id}`}
                  className="w-full md:w-20 h-40 md:h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0 border border-border"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.images?.[0] || '/placeholder-image.svg'}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/listings/${item.id}`} className="font-semibold hover:underline truncate">
                      {item.title}
                    </Link>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded-full ${
                        STATUS_STYLES[status] || STATUS_STYLES.AVAILABLE
                      }`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span>
                      {item.listing_type === 'SELL'
                        ? formatEgp(item.price)
                        : item.listing_type === 'DONATE'
                        ? '🎁 Free'
                        : '🔁 Swap'}
                    </span>
                    <span>•</span>
                    <span>{item.categories?.name || 'General'}</span>
                    <span>•</span>
                    <span>📍 {item.campus_spot}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {item.views_count || 0}
                    </span>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                  {status !== 'COMPLETED' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatus(item.id, 'COMPLETED')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Complete
                    </button>
                  )}

                  {status === 'AVAILABLE' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatus(item.id, 'RESERVED')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-amber-100 text-amber-900 hover:bg-amber-200 rounded-lg disabled:opacity-50"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      Reserve
                    </button>
                  )}

                  {(status === 'RESERVED' || status === 'ARCHIVED') && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatus(item.id, 'AVAILABLE')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-border hover:bg-muted rounded-lg disabled:opacity-50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Relist
                    </button>
                  )}

                  <Link
                    href={`/listings/${item.id}/edit`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-border hover:bg-muted rounded-lg"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </Link>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-muted-foreground hover:text-destructive rounded-lg hover:bg-red-50 transition-colors"
                    aria-label="Delete listing"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
