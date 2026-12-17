import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getCategories, getListing } from '@/features/listings/actions';
import { getUser } from '@/features/auth/actions';
import { CreateListingForm } from '@/features/listings/components/create-listing-form';

export const dynamic = 'force-dynamic';

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [{ listing, error }, categories, user] = await Promise.all([
    getListing(id),
    getCategories(),
    getUser(),
  ]);

  if (!user) {
    redirect(`/login?redirectTo=/listings/${id}/edit`);
  }

  if (error || !listing) {
    notFound();
  }

  if (listing.user_id !== user.id) {
    redirect(`/listings/${id}`);
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="max-w-3xl mx-auto mb-6">
        <Link
          href={`/listings/${id}`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Listing
        </Link>
        <h1 className="text-3xl font-bold">Edit Listing</h1>
        <p className="text-muted-foreground mt-1">
          Update your item details, pricing, swap preference, or photos
        </p>
      </div>

      <CreateListingForm categories={categories} initialData={listing} />
    </div>
  );
}
