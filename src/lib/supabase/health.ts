/**
 * Lightweight, Edge- and Node-compatible Supabase reachability check.
 * - For Supabase Cloud URLs (*.supabase.co): returns true immediately so
 *   high-latency networks or TLS handshakes are never falsely treated as offline.
 * - For local Supabase (127.0.0.1 / localhost): performs a fast cached health
 *   probe to prevent GoTrueClient 30s retry loops when Docker is stopped.
 */

let cachedReachable: boolean | null = null;
let cachedAt = 0;
let inFlightCheck: Promise<boolean> | null = null;

const REACHABLE_TTL_MS = 15_000;
const UNREACHABLE_TTL_MS = 8_000;

export async function isSupabaseReachable(): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return false;
  }

  // Always trust hosted cloud Supabase URLs directly
  const isLocal = url.includes('127.0.0.1') || url.includes('localhost');
  if (!isLocal) {
    return true;
  }

  const now = Date.now();
  if (cachedReachable !== null) {
    const ttl = cachedReachable ? REACHABLE_TTL_MS : UNREACHABLE_TTL_MS;
    if (now - cachedAt < ttl) {
      return cachedReachable;
    }
  }

  if (inFlightCheck) {
    return inFlightCheck;
  }

  inFlightCheck = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    try {
      const res = await fetch(`${url.replace(/\/$/, '')}/auth/v1/health`, {
        method: 'GET',
        headers: { apikey: anonKey },
        signal: controller.signal,
        cache: 'no-store',
      });
      cachedReachable = res.ok || res.status < 500;
    } catch {
      cachedReachable = false;
    } finally {
      clearTimeout(timer);
      cachedAt = Date.now();
      inFlightCheck = null;
    }
    return cachedReachable;
  })();

  return inFlightCheck;
}
