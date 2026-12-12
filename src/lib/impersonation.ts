/**
 * Admin "view as member" — the browser side.
 * ---------------------------------------------------------------------------
 * The admin's own session lives in localStorage, which every tab shares. The
 * member view opens in a NEW tab and keeps its session in sessionStorage, which
 * belongs to that tab alone, so the admin stays signed in as admin everywhere
 * else and closing the tab ends the view.
 *
 * Hand-off: the admin tab puts the token in localStorage under a one-time key
 * and opens /admin-view#<key>. The new tab moves it into its own
 * sessionStorage and deletes the key straight away, so the token never
 * appears in a URL or the browser history.
 *
 * The backend makes the token read-only and expires it after 30 minutes; this
 * file only decides which storage the app reads its session from.
 */
const SESSION_KEY = 'admin-impersonation';
const HANDOFF_PREFIX = 'admin-view-handoff:';
const AUTH_KEY = 'auth-storage';
const HANDOFF_MAX_AGE_MS = 60 * 1000;

export interface ImpersonationSession {
  memberId: string;
  fullName: string;
  adminName: string;
  expiresAt: string;
}

const safe = <T,>(fn: () => T, fallback: T): T => {
  try { return fn(); } catch { return fallback; }
};

export const getImpersonation = (): ImpersonationSession | null =>
  safe(() => {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as ImpersonationSession) : null;
  }, null);

export const isImpersonating = (): boolean => getImpersonation() !== null;

/** Where the signed-in session is kept for this tab. */
export const authStorage = (): Storage => (isImpersonating() ? sessionStorage : localStorage);

/** Admin tab: stash the token and open the member view in a tab we already own. */
export const openMemberView = (
  win: Window,
  data: { token: string; expiresAt: string; memberId: string; fullName: string; adminName: string },
) => {
  const key = `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
  localStorage.setItem(HANDOFF_PREFIX + key, JSON.stringify({ ...data, createdAt: Date.now() }));
  win.location.href = `/admin-view#${key}`;
};

/**
 * New tab: runs before the app (and its auth store) loads — see main.tsx.
 * Also sweeps any hand-off key that was never picked up.
 */
export const bootstrapImpersonation = () => {
  safe(() => {
    for (const k of Object.keys(localStorage)) {
      if (!k.startsWith(HANDOFF_PREFIX)) continue;
      const v = JSON.parse(localStorage.getItem(k) || '{}');
      if (!v.createdAt || Date.now() - v.createdAt > HANDOFF_MAX_AGE_MS) localStorage.removeItem(k);
    }
  }, undefined);

  if (window.location.pathname !== '/admin-view') return;

  const key = window.location.hash.slice(1);
  const raw = safe(() => localStorage.getItem(HANDOFF_PREFIX + key), null);
  safe(() => localStorage.removeItem(HANDOFF_PREFIX + key), undefined);

  if (!raw) {
    window.history.replaceState(null, '', isImpersonating() ? '/dashboard' : '/login');
    return;
  }

  const data = JSON.parse(raw);
  const session: ImpersonationSession = {
    memberId: data.memberId,
    fullName: data.fullName,
    adminName: data.adminName,
    expiresAt: data.expiresAt,
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  sessionStorage.setItem(AUTH_KEY, JSON.stringify({
    state: { token: data.token, user: { memberId: data.memberId, fullName: data.fullName, role: 'user' }, bankDetails: null },
    version: 0,
  }));
  window.history.replaceState(null, '', '/dashboard');
};

/** Leave the member view: forget this tab's session and close it. */
export const endImpersonation = () => {
  safe(() => {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(AUTH_KEY);
  }, undefined);
  window.close();
  // window.close() is ignored if the browser did not let us open this tab.
  window.location.href = '/admin/users';
};
