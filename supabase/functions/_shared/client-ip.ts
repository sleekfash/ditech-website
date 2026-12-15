// The Supabase edge gateway provides this value from Cloudflare. Do not trust
// x-real-ip or x-forwarded-for, which callers can set themselves.
export function getTrustedClientIp(req: Request): string | null {
  const ip = req.headers.get("cf-connecting-ip")?.trim();
  if (!ip || ip.length > 45 || ip.includes(",")) return null;
  return ip;
}