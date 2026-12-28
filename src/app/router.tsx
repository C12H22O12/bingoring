import { createBrowserRouter } from 'react-router';
import { EmptyState, primaryButton } from '../components/EmptyState';
import { NotFound } from '../components/NotFound';
import { HomeScreen } from '../features/home/HomeScreen';
import { PlansScreen } from '../features/plan/PlansScreen';
import { RecordsScreen } from '../features/record/RecordsScreen';
import { MyScreen } from '../features/settings/MyScreen';
import { TeamScreen } from '../features/settings/TeamScreen';
import { StadiumScreen } from '../features/stadium/StadiumScreen';
import { t } from '../locales';
import { AppShell } from './AppShell';

const tabs = { tabs: true };

const ErrorScreen = () => (
  <main className="flex h-dvh flex-col">
    <EmptyState
      action={<button type="button" className={primaryButton} onClick={() => window.location.reload()}>{t('error.action')}</button>}
    >
      {t('error.title')}
    </EmptyState>
  </main>
);

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <ErrorScreen />,
    children: [
      { path: '/', element: <HomeScreen />, handle: tabs },
      { path: '/plans', element: <PlansScreen />, handle: tabs },
      { path: '/records', element: <RecordsScreen />, handle: tabs },
      { path: '/stadiums/:stadiumId', element: <StadiumScreen /> },
      { path: '/my', element: <MyScreen /> },
      { path: '/my/team', element: <TeamScreen /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
