import { Outlet, useLocation } from 'react-router';
import { Toaster } from '../components/Toast';
import { useTeam } from '../platform/settings';

/** Fills the screen on phones; a centred column on wider ones. */
export function AppShell() {
  const team = useTeam();
  const { pathname } = useLocation();
  return (
    <div id="shell" data-team={team ?? 'none'} className="relative mx-auto flex h-dvh max-w-[480px] flex-col overflow-hidden bg-bg text-body text-ink">
      {/* key: every screen starts at the top */}
      <div key={pathname} className="flex min-h-0 flex-1 flex-col">
        <Outlet />
      </div>
      <Toaster />
    </div>
  );
}
