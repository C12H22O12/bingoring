import { Link } from 'react-router';
import { EmptyState, primaryButton } from '../../components/EmptyState';
import { TopBar } from '../../components/TopBar';
import { t } from '../../locales';

export function PlansScreen() {
  return (
    <>
      <TopBar title={t('tab.plans')} />
      <main className="flex flex-1 flex-col">
        <EmptyState action={<Link to="/" className={primaryButton}>{t('plans.emptyAction')}</Link>}>{t('plans.empty')}</EmptyState>
      </main>
    </>
  );
}
