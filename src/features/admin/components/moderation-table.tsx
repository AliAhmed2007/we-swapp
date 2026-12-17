'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Trash2, RotateCcw, Flag, ExternalLink } from 'lucide-react';
import { dismissReport, forceDelistListing, restoreListing } from '../actions';

interface ReportItem {
  id: string;
  listing_id: string;
  reason: string;
  status: string | null;
  created_at: string | null;
  reporter: { full_name: string; university_email: string } | null;
  listings: {
    id: string;
    title: string;
    description: string;
    images: string[];
    listing_type: string;
    price: number | null;
    status: string | null;
    campus_spot: string;
    profiles: { full_name: string; university_email: string } | null;
  } | null;
}

interface AdminListingItem {
  id: string;
  title: string;
  listing_type: string;
  price: number | null;
  status: string | null;
  campus_spot: string;
  images: string[];
  created_at: string | null;
  profiles: { full_name: string; university_email: string } | null;
  categories: { name: string } | null;
}

interface ModerationTableProps {
  initialReports: ReportItem[];
  initialListings: AdminListingItem[];
}

export function ModerationTable({
  initialReports,
  initialListings,
}: ModerationTableProps) {
  const router = useRouter();
  const [tab, setTab] = useState<'reports' | 'listings'>('reports');
  const [reports, setReports] = useState(initialReports);
  const [listings, setListings] = useState(initialListings);
  const [busyId, setBusyId] = useState<string | null>(null);

  const pendingCount = reports.filter((r) => (r.status || 'PENDING') === 'PENDING').length;

  const handleDismiss = async (reportId: string) => {
    setBusyId(reportId);
    const res = await dismissReport(reportId);
    setBusyId(null);
    if (res.success) {
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: 'DISMISSED' } : r))
      );
      router.refresh();
    }
  };

  const handleForceDelist = async (listingId: string, reportId?: string) => {
    const reason = prompt('Moderation note for delisting this item:', 'Violated campus guidelines');
    if (reason === null) return;

    setBusyId(reportId || listingId);
    const res = await forceDelistListing(listingId, reportId, reason || undefined);
    setBusyId(null);

    if (res.success) {
      if (reportId) {
        setReports((prev) =>
          prev.map((r) =>
            r.id === reportId
              ? {
                  ...r,
                  status: 'RESOLVED',
                  listings: r.listings ? { ...r.listings, status: 'ARCHIVED' } : null,
                }
              : r
          )
        );
      }
      setListings((prev) =>
        prev.map((l) => (l.id === listingId ? { ...l, status: 'ARCHIVED' } : l))
      );
      router.refresh();
    }
  };

  const handleRestore = async (listingId: string) => {
    setBusyId(listingId);
    const res = await restoreListing(listingId);
    setBusyId(null);
    if (res.success) {
      setListings((prev) =>
        prev.map((l) => (l.id === listingId ? { ...l, status: 'AVAILABLE' } : l))
      );
      router.refresh();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('reports')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'reports'
              ? 'bg-slate-900 text-white'
              : 'bg-muted hover:bg-muted/80 text-foreground'
          }`}
        >
          Flagged Reports ({pendingCount} pending)
        </button>
        <button
          type="button"
          onClick={() => setTab('listings')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === 'listings'
              ? 'bg-slate-900 text-white'
              : 'bg-muted hover:bg-muted/80 text-foreground'
          }`}
        >
          All Campus Listings ({listings.length})
        </button>
      </div>

      {tab === 'reports' ? (
        reports.length === 0 ? (
          <div className="text-center py-14 bg-card border border-border rounded-xl">
            <Flag className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
            <p className="font-semibold">All clear!</p>
            <p className="text-sm text-muted-foreground">
              No listings have been flagged by students yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => {
              const isPending = (report.status || 'PENDING') === 'PENDING';
              const listing = report.listings;
              const isBusy = busyId === report.id;

              return (
                <div
                  key={report.id}
                  className="bg-card border border-border rounded-xl p-5 shadow-sm grid md:grid-cols-3 gap-5"
                >
                  {/* Report Details */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                          isPending
                            ? 'bg-red-100 text-red-700'
                            : report.status === 'RESOLVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {report.status || 'PENDING'}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {report.created_at
                          ? new Date(report.created_at).toLocaleString()
                          : ''}
                      </span>
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Report Reason
                    </p>
                    <p className="text-sm bg-red-50 border border-red-100 rounded-lg p-3 text-red-900">
                      {report.reason}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Reported by: <strong>{report.reporter?.full_name || 'Student'}</strong>
                    </p>
                  </div>

                  {/* Listing Preview */}
                  <div className="flex gap-3">
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0 border border-border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={listing?.images?.[0] || '/placeholder-image.svg'}
                        alt={listing?.title || 'Listing'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <Link
                        href={`/listings/${report.listing_id}`}
                        className="font-semibold text-sm hover:underline inline-flex items-center gap-1"
                      >
                        {listing?.title || 'Deleted Listing'}
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {listing?.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Owner: {listing?.profiles?.full_name || 'Unknown'} • Status:{' '}
                        <strong>{listing?.status || 'N/A'}</strong>
                      </p>
                    </div>
                  </div>

                  {/* Moderation Actions */}
                  <div className="flex flex-col justify-center gap-2">
                    {isPending ? (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDismiss(report.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Approve &amp; Clear Flag
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleForceDelist(report.listing_id, report.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4" />
                          Force Delist Item
                        </button>
                      </>
                    ) : (
                      <p className="text-xs text-muted-foreground text-center">
                        Moderated ({report.status})
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/60 border-b border-border text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {listings.map((item) => {
                  const isBusy = busyId === item.id;
                  return (
                    <tr key={item.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <Link
                          href={`/listings/${item.id}`}
                          className="font-medium hover:underline"
                        >
                          {item.title}
                        </Link>
                        <div className="text-xs text-muted-foreground">
                          {item.categories?.name} • {item.campus_spot}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="font-medium">{item.profiles?.full_name}</div>
                        <div className="text-muted-foreground">
                          {item.profiles?.university_email}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium">{item.listing_type}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-muted">
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {item.status === 'ARCHIVED' ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRestore(item.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-muted disabled:opacity-50"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Restore
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleForceDelist(item.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delist
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
