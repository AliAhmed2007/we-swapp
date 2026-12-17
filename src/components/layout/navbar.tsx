import Link from 'next/link';
import Image from 'next/image';
import { ROUTES } from '@/lib/constants';
import { NavbarClient } from './navbar-client';
import { createClient, hasSupabaseAuthCookie } from '@/lib/supabase/server';
import { isSupabaseReachable } from '@/lib/supabase/health';

const navLinks = [
  { href: ROUTES.BROWSE, label: 'Browse All' },
  { href: ROUTES.SWAP_HUB, label: 'Swap Hub' },
  { href: ROUTES.BUY_FREE, label: 'Buy & Free' },
  { href: ROUTES.IMPACT, label: 'Impact' },
];

export default async function Navbar() {
  let user = null;
  let isAdmin = false;

  try {
    if ((await hasSupabaseAuthCookie()) && (await isSupabaseReachable())) {
      const supabase = await createClient();
      const { data } = await supabase.auth.getUser();
      user = data.user;

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        isAdmin = profile?.role === 'ADMIN';
      }
    }
  } catch {
    // Gracefully fall back to logged-out navbar if Supabase is unreachable or during static rendering
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 w-full border-b border-emerald-400/15 bg-[#061c17]/90 backdrop-blur-xl shadow-lg shadow-black/10">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link href={ROUTES.HOME} className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="relative w-10 h-10 rounded-xl overflow-hidden ring-1 ring-emerald-400/30 group-hover:scale-105 transition-transform duration-200 shadow-md shadow-emerald-950/50">
              <Image
                src="/weswap-icon.jpeg"
                alt="We-Swap"
                fill
                className="object-cover"
                sizes="40px"
                priority
              />
            </div>
            <span className="text-xl font-bold tracking-tight text-white hidden sm:inline-block">
              We-<span className="text-[#10d08a]">Swap</span>
            </span>
          </Link>

          {/* Client-side interactive parts */}
          <NavbarClient user={user} isAdmin={isAdmin} navLinks={navLinks} />
        </div>
      </div>
    </nav>
  );
}
