import { Outlet, useLocation, useMatches } from 'react-router';
import { TabBar } from '../components/TabBar';
import { useTeam } from '../platform/settings';

/** Fills the screen on phones; a centred column on wider ones. */
export function AppShell() {
  const team = useTeam();
  const { pathname } = useLocation();
  const showTabs = useMatches().some((match) => (match.handle as { tabs?: boolean } | undefined)?.tabs);
  return (
    <div
      data-team={team ?? 'none'}
      className="mx-auto flex h-dvh max-w-[480px] flex-col bg-bg pt-[env(safe-area-inset-top)] text-body text-ink"
    >
      {/* key: every screen starts at the top */}
      <div key={pathname} className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <Outlet />
      </div>
      {showTabs && <TabBar />}
    </div>
  );
}
