import { Icon } from '../../components/Icon';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { TopBar } from '../../components/TopBar';
import { useSheet } from '../../components/useSheet';
import { t } from '../../locales';

const LICENSES = [
  ['React', 'MIT'], ['React Router', 'MIT'], ['Radix Primitives', 'MIT'], ['dnd kit', 'MIT'], ['idb', 'ISC'], ['Tailwind CSS', 'MIT'], ['Zod', 'MIT'],
  ['Pretendard', 'SIL Open Font License 1.1'], ['Barlow Condensed', 'SIL Open Font License 1.1'], ['Natural Earth', 'Public domain'],
] as const;

export function VersionScreen() {
  const { sheet, open, close } = useSheet();
  return (
    <Screen title={t('version.title')} header={<TopBar title={t('version.title')} backTo="/my" />}>
      <div className="grid justify-items-center gap-1 border-b border-line py-9">
        <span className="mb-3 grid size-26 grid-cols-3 gap-1 rounded-16 bg-fill p-4">
          {Array.from({ length: 9 }, (_, i) => <i key={i} className={`rounded-4 bg-on-fill ${i === 2 || i === 6 ? 'opacity-35' : ''}`} />)}
        </span>
        <p className="text-title-lg font-bold">{t('app.name')}</p>
        <p className="num text-ink-muted">{__APP_VERSION__}</p>
      </div>
      <button type="button" onClick={() => open('licenses')} className="flex min-h-16 items-center border-b border-line px-5 text-left font-medium"><span className="flex-1">{t('version.licenses')}</span><Icon name="next" className="size-6 text-ink-muted" /></button>
      {sheet === 'licenses' && (
        <Sheet title={t('version.licenses')} onClose={close}>
          <ul>{LICENSES.map(([name, license]) => <li key={name} className="border-b border-line py-3"><p className="font-medium">{name}</p><p className="text-caption text-ink-muted">{license}</p></li>)}</ul>
        </Sheet>
      )}
    </Screen>
  );
}
