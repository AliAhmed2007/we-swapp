import { getModerationQueue } from '@/features/admin/actions';
import { ModerationTable } from '@/features/admin/components/moderation-table';

export const dynamic = 'force-dynamic';

export default async function AdminListingsPage() {
  const { reports, listings } = await getModerationQueue();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Listing Moderation Queue</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Inspect flagged items and enforce safe campus marketplace standards
        </p>
      </div>

      <ModerationTable initialReports={reports} initialListings={listings} />
    </div>
  );
}
