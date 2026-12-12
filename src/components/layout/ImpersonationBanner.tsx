import { useEffect, useState } from 'react';
import { Eye, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getImpersonation, endImpersonation } from '@/lib/impersonation';

/**
 * Shown across the top of every member page while an admin is viewing the
 * account, so it is never mistaken for the admin's own session.
 */
export const ImpersonationBanner = () => {
  const session = getImpersonation();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!session) return;
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, [session]);

  if (!session) return null;

  const minsLeft = Math.max(0, Math.ceil((new Date(session.expiresAt).getTime() - now) / 60000));

  return (
    <div className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-2 bg-amber-500 px-4 py-2 text-sm text-black">
      <div className="flex min-w-0 items-center gap-2">
        <Eye className="h-4 w-4 shrink-0" />
        <span className="min-w-0">
          Admin view of <b>{session.fullName}</b> <span className="font-mono">({session.memberId})</span>
          <span className="hidden sm:inline"> · read-only · opened by {session.adminName}</span>
          <span> · {minsLeft} min left</span>
        </span>
      </div>
      <Button size="sm" variant="secondary" className="h-7 bg-black/80 text-white hover:bg-black" onClick={endImpersonation}>
        <X className="mr-1 h-3.5 w-3.5" /> Exit view
      </Button>
    </div>
  );
};

export default ImpersonationBanner;
