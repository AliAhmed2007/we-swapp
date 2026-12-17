import { getCategories } from '@/features/listings/actions';
import { CreateListingForm } from '@/features/listings/components/create-listing-form';
import { PageHero } from '@/components/ui/page-hero';

export const dynamic = 'force-dynamic';

export default async function CreateListingPage() {
  const categories = await getCategories();

  return (
    <div>
      <PageHero
        badge="✨ Share with Campus"
        title="List an Item"
        description="Post textbooks, electronics, dorm essentials, or free donations in under a minute."
        variant="emerald"
      />
      <div className="container mx-auto px-4 py-10">
        <CreateListingForm categories={categories} />
      </div>
    </div>
  );
}
