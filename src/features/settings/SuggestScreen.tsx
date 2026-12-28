import { primaryButton } from '../../components/buttons';
import { Icon } from '../../components/Icon';
import { NotFound } from '../../components/NotFound';
import { BottomBar, Screen } from '../../components/Screen';
import { TopBar } from '../../components/TopBar';
import { t } from '../../locales';
import { REPORT_FORM_URL } from './report';

export function SuggestScreen() {
  if (!REPORT_FORM_URL) return <NotFound />;
  return (
    <Screen
      title={t('suggest.title')}
      className="px-5 pt-3 pb-6"
      header={<TopBar title={t('suggest.title')} backTo="/my" />}
      footer={<BottomBar><a href={REPORT_FORM_URL} target="_blank" rel="noreferrer" className={primaryButton}>{t('suggest.open')}<Icon name="external" className="size-5" /></a></BottomBar>}
    >
      <p className="text-title-lg font-bold whitespace-pre-line">{t('suggest.heading')}</p>
      <p className="mt-3 text-ink-muted">{t('suggest.body')}</p>
      <h2 className="mt-7 mb-3 text-title font-bold">{t('suggest.fields')}</h2>
      <ol className="grid gap-3">
        {(['suggest.field1', 'suggest.field2', 'suggest.field3'] as const).map((key, i) => (
          <li key={key} className="flex items-center gap-3 font-medium"><span className="num grid size-7 place-items-center rounded-full bg-fill font-bold text-on-fill">{i + 1}</span>{t(key)}</li>
        ))}
      </ol>
    </Screen>
  );
}
