import { NavLink } from 'react-router';
import { t } from '../locales';
import { Icon } from './Icon';

const TABS = [
  { to: '/plans', icon: 'plans', label: 'tab.plans' },
  { to: '/', icon: 'home', label: 'tab.home' },
  { to: '/records', icon: 'records', label: 'tab.records' },
] as const;

export function TabBar() {
  return (
    <nav
      aria-label={t('tab.label')}
      className="grid flex-none grid-cols-3 border-t border-line bg-bg px-3 pt-2 pb-[max(env(safe-area-inset-bottom),8px)]"
    >
      {TABS.map(({ to, icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end
          className="group flex min-h-13 flex-col items-center gap-0.5 pt-2 text-caption leading-tight font-medium text-ink-muted aria-[current=page]:font-bold aria-[current=page]:text-ink"
        >
          <span className="mb-0.5 h-[3px] w-5 rounded-full group-aria-[current=page]:bg-point-ui" />
          <Icon name={icon} className="size-6.5 group-aria-[current=page]:stroke-2 group-aria-[current=page]:text-point-ui" />
          {t(label)}
        </NavLink>
      ))}
    </nav>
  );
}
