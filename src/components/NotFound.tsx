import { Link } from 'react-router';
import { t } from '../locales';
import { primaryButton } from './buttons';
import { EmptyState } from './EmptyState';
import { Screen } from './Screen';

export const NotFound = () => (
  <Screen title={t('notFound.title')} className="pt-[env(safe-area-inset-top)]">
    <EmptyState title={t('notFound.title')} action={<Link to="/" className={primaryButton}>{t('notFound.action')}</Link>} />
  </Screen>
);
