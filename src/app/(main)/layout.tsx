import { Footer } from '@/components/layout/footer';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col pt-16 bg-[#f4f8f6]">
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
