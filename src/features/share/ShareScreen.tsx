import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { primaryButton, secondaryButton } from '../../components/buttons';
import { Icon } from '../../components/Icon';
import { NotFound } from '../../components/NotFound';
import { BottomBar, Screen } from '../../components/Screen';
import { Segments } from '../../components/Segments';
import { toast } from '../../components/Toast';
import { TopBar } from '../../components/TopBar';
import type { Plan } from '../../domain/plan';
import { t } from '../../locales';
import { canShareFile, downloadFile, shareFile } from '../../platform/share';
import { updatePlan, usePhotos } from '../../platform/store';
import { usePlanParam } from '../plan/usePlanParam';
import { CardCanvas, renderCard } from './CardCanvas';
import { cardModel } from './cardModel';
import { makeCard } from './makeCard';
import { usePhotoBitmap } from './usePhotoBitmap';

export function ShareScreen() {
  const plan = usePlanParam();
  return plan ? <Share plan={plan} /> : <NotFound />;
}

function Share({ plan }: { plan: Plan }) {
  const model = useMemo(() => cardModel(plan), [plan]);
  const photo = usePhotoBitmap(usePhotos(plan.id).find((item) => item.id === plan.share.photoId)?.url);
  const [made, setMade] = useState<Awaited<ReturnType<typeof makeCard<File>>> | null>(null);
  const file = made?.card;
  const shown = made?.fellBack ? made : { settings: plan.share, photo };

  // Made ahead of time: phones only allow sharing right after the tap.
  useEffect(() => {
    let live = true;
    setMade(null);
    makeCard((settings, bitmap) => renderCard(model, settings, bitmap, `bingoring-${plan.visitDate}.png`), plan.share, photo)
      .then((result) => {
        if (!live) return;
        setMade(result);
        if (result.fellBack) toast(t('share.fellBack'));
      })
      .catch((error) => {
        console.error(error);
        if (live) toast(t('share.failed'));
      });
    return () => {
      live = false;
    };
  }, [model, plan.share, plan.visitDate, photo]);

  const save = () => {
    downloadFile(file!);
    toast(t('share.saved'));
  };
  const share = () => {
    if (canShareFile(file!)) shareFile(file!).catch(save);
    else save();
  };

  return (
    <Screen
      title={t('share.title')}
      className="items-center bg-panel px-5 pt-2 pb-6"
      header={<TopBar title={t('share.title')} backTo={`/records/${plan.id}`} className="bg-panel" />}
      footer={
        <BottomBar>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={`${secondaryButton} px-2 whitespace-nowrap`} disabled={!file} onClick={save}><Icon name="save" />{t('share.save')}</button>
            <button type="button" className={`${primaryButton} px-2 whitespace-nowrap`} disabled={!file} onClick={share}><Icon name="share" />{t('share.share')}</button>
          </div>
        </BottomBar>
      }
    >
      <div className={`flex-none overflow-hidden rounded-16 shadow-float ${plan.share.ratio === '4:5' ? 'w-full max-w-[330px]' : 'w-full max-w-[250px]'}`}>
        <CardCanvas model={model} settings={shown.settings} photo={shown.photo} role="img" aria-label={t('share.preview', { title: model.title })} />
      </div>
      <div className="mt-5"><Segments value={plan.share.ratio} options={['4:5', '9:16']} onChange={(ratio) => updatePlan(plan.id, (p) => ({ ...p, share: { ...p.share, ratio, stampAt: null } }))} /></div>
      <Link to={`/records/${plan.id}/image/edit`} className="mt-3 inline-flex min-h-13 items-center gap-2 px-4 font-bold"><Icon name="image" />{t('share.decorate')}</Link>
    </Screen>
  );
}
