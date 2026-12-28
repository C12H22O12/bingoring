import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { primaryButton, secondaryButton } from '../../components/buttons';
import { Icon } from '../../components/Icon';
import { BottomBar, Screen } from '../../components/Screen';
import { toast } from '../../components/Toast';
import { TopBar } from '../../components/TopBar';
import { isRecord } from '../../domain/plan';
import { t } from '../../locales';
import { clearAll, countPhotos, usePlans } from '../../platform/store';
import { Stat } from '../record/RecordsScreen';

export function ClearScreen() {
  const navigate = useNavigate();
  const plans = usePlans();
  const records = plans.filter((plan) => isRecord(plan)).length;
  const [photos, setPhotos] = useState<number | null>(null);
  const [agreed, setAgreed] = useState(false);
  useEffect(() => void countPhotos().then(setPhotos, console.error), []);
  return (
    <Screen
      title={t('clear.title')}
      className="px-5 pt-3 pb-6"
      header={<TopBar title={t('clear.title')} backTo="/my" />}
      footer={
        <BottomBar>
          <button
            type="button"
            disabled={!agreed}
            className={primaryButton}
            onClick={async () => {
              if (!(await clearAll())) return;
              void navigate('/', { replace: true });
              toast(t('clear.done'));
            }}
          >
            {t('clear.action')}
          </button>
          <Link to="/my" className={secondaryButton}>{t('common.cancel')}</Link>
        </BottomBar>
      }
    >
      <p className="text-title-lg font-bold whitespace-pre-line">{t('clear.heading')}</p>
      <div className="grid grid-cols-3 gap-2 pt-5">
        <Stat label={t('clear.plans')} value={plans.length - records} />
        <Stat label={t('clear.records')} value={records} />
        <Stat label={t('clear.photos')} value={photos ?? '—'} />
      </div>
      <p className="flex items-center gap-2 py-5"><Icon name="info" className="size-5" />{t('clear.warning')}</p>
      <label className="flex min-h-14 cursor-pointer items-center gap-3 border-y border-line has-focus-visible:outline-2 has-focus-visible:outline-ink">
        <input type="checkbox" className="peer sr-only" checked={agreed} onChange={() => setAgreed(!agreed)} />
        <span className="grid size-6.5 flex-none place-items-center rounded-8 border-2 border-line-strong text-transparent peer-checked:border-fill peer-checked:bg-fill peer-checked:text-on-fill"><Icon name="check" className="size-5 stroke-2" /></span>
        {t('clear.agree')}
      </label>
    </Screen>
  );
}
