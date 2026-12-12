import { useState } from 'react';
import { LogIn, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button, type ButtonProps } from '@/components/ui/button';
import { startImpersonation } from '@/services/adminService';
import { openMemberView } from '@/lib/impersonation';

interface Props extends Omit<ButtonProps, 'onClick'> {
  memberId: string;
  /** Icon only — for table rows. */
  compact?: boolean;
}

/**
 * Opens the member's own dashboard in a new tab, signed in as them, read-only.
 * No password needed; the backend logs every use.
 */
export const ViewAsMemberButton = ({ memberId, compact, ...props }: Props) => {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    // Open the tab inside the click, before any await, or popup blockers stop it.
    const win = window.open('about:blank', '_blank');
    if (!win) {
      toast.error('Your browser blocked the new tab. Allow pop-ups for this site and try again.');
      return;
    }
    setLoading(true);
    try {
      const grant = await startImpersonation(memberId);
      openMemberView(win, {
        token: grant.token,
        expiresAt: grant.expiresAt,
        memberId: grant.user.memberId,
        fullName: grant.user.fullName,
        adminName: grant.admin.fullName,
      });
    } catch (err: any) {
      win.close();
      toast.error(err?.response?.data?.message || 'Could not open this account.');
    } finally {
      setLoading(false);
    }
  };

  if (compact) {
    return (
      <Button variant="ghost" size="icon" title="View as member (read-only)" onClick={handleClick} disabled={loading} {...props}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4 text-amber-600" />}
      </Button>
    );
  }

  return (
    <Button variant="outline" size="sm" className="border-amber-500/60 text-amber-700 hover:bg-amber-500/10 dark:text-amber-400" onClick={handleClick} disabled={loading} {...props}>
      {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
      View as Member
    </Button>
  );
};

export default ViewAsMemberButton;
