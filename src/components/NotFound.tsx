import { Link } from 'react-router';
import { t } from '../locales';
import { EmptyState, primaryButton } from './EmptyState';

export const NotFound = () => (
  <EmptyState action={<Link to="/" className={primaryButton}>{t('notFound.action')}</Link>}>{t('notFound.title')}</EmptyState>
);
