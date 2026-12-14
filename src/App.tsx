import { LandingView } from './components/landing/LandingView';
import { AppLayout } from './components/layout/AppLayout';
import { LockScreen } from './components/layout/LockScreen';
import { ReportsView } from './features/reports/ReportsView';
import { SettingsView } from './features/settings/SettingsView';
import { StudentsView } from './features/students/StudentsView';
import { TodayView } from './features/today/TodayView';
import { WavesView } from './features/waves/WavesView';
import { useSessionGuards } from './hooks/useSessionGuards';
import { useVaultStore } from './store/useVaultStore';

export default function App() {
  useSessionGuards();

  const vault = useVaultStore((s) => s.vault);
  const isLocked = useVaultStore((s) => s.isLocked);
  const activeView = useVaultStore((s) => s.activeView);

  if (isLocked) {
    return <LockScreen />;
  }

  if (!vault) {
    return <LandingView />;
  }

  return (
    <AppLayout>
      {activeView === 'aujourdhui' && <TodayView />}
      {activeView === 'vagues' && <WavesView />}
      {activeView === 'eleves' && <StudentsView />}
      {activeView === 'bilans' && <ReportsView />}
      {activeView === 'parametres' && <SettingsView />}
    </AppLayout>
  );
}
