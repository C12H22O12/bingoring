import { EmptyState } from '../../components/EmptyState';
import { TopBar } from '../../components/TopBar';
import { t } from '../../locales';

export function RecordsScreen() {
  return (
    <>
      <TopBar title={t('tab.records')} />
      <main className="flex flex-1 flex-col">
        <EmptyState>{t('records.empty')}</EmptyState>
      </main>
    </>
  );
}
