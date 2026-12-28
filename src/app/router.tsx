import { createBrowserRouter } from 'react-router';
import { primaryButton } from '../components/buttons';
import { EmptyState } from '../components/EmptyState';
import { NotFound } from '../components/NotFound';
import { HomeScreen } from '../features/home/HomeScreen';
import { OnboardingScreen } from '../features/onboarding/OnboardingScreen';
import { CheckScreen } from '../features/plan/CheckScreen';
import { PlanScreen } from '../features/plan/PlanScreen';
import { PlansScreen } from '../features/plan/PlansScreen';
import { RouteScreen } from '../features/plan/RouteScreen';
import { RecordScreen } from '../features/record/RecordScreen';
import { RecordsScreen } from '../features/record/RecordsScreen';
import { StatsScreen } from '../features/record/StatsScreen';
import { ClearScreen } from '../features/settings/ClearScreen';
import { MyScreen } from '../features/settings/MyScreen';
import { SuggestScreen } from '../features/settings/SuggestScreen';
import { TeamScreen } from '../features/settings/TeamScreen';
import { VersionScreen } from '../features/settings/VersionScreen';
import { DecorateScreen } from '../features/share/DecorateScreen';
import { ShareScreen } from '../features/share/ShareScreen';
import { CategoryScreen } from '../features/stadium/CategoryScreen';
import { StadiumScreen } from '../features/stadium/StadiumScreen';
import { t } from '../locales';
import { AppShell } from './AppShell';

const ErrorScreen = () => (
  <main className="mx-auto max-w-[480px]">
    <EmptyState
      title={t('error.title')}
      action={<button type="button" className={primaryButton} onClick={() => window.location.reload()}>{t('error.action')}</button>}
    />
  </main>
);

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <ErrorScreen />,
    children: [
      { path: '/', element: <HomeScreen /> },
      { path: '/welcome', element: <OnboardingScreen /> },
      { path: '/stadiums/:stadiumId', element: <StadiumScreen /> },
      { path: '/stadiums/:stadiumId/:category', element: <CategoryScreen /> },
      { path: '/plans', element: <PlansScreen /> },
      { path: '/plans/:planId', element: <PlanScreen /> },
      { path: '/plans/:planId/route', element: <RouteScreen /> },
      { path: '/plans/:planId/check', element: <CheckScreen /> },
      { path: '/records', element: <RecordsScreen /> },
      { path: '/records/stats', element: <StatsScreen /> },
      { path: '/records/:planId', element: <RecordScreen /> },
      { path: '/records/:planId/image', element: <ShareScreen /> },
      { path: '/records/:planId/image/edit', element: <DecorateScreen /> },
      { path: '/my', element: <MyScreen /> },
      { path: '/my/team', element: <TeamScreen /> },
      { path: '/my/suggest', element: <SuggestScreen /> },
      { path: '/my/version', element: <VersionScreen /> },
      { path: '/my/clear', element: <ClearScreen /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
