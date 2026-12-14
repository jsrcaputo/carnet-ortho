import { LandingView } from './components/landing/LandingView';
import { AppLayout } from './components/layout/AppLayout';
import { LockScreen } from './components/layout/LockScreen';
import { MilestonePlaceholder } from './components/placeholders/MilestonePlaceholder';
import { useSessionGuards } from './hooks/useSessionGuards';
import { useVaultStore } from './store/useVaultStore';

export default function App() {
  useSessionGuards();

  const vault = useVaultStore((s) => s.vault);
  const isLocked = useVaultStore((s) => s.isLocked);

  if (isLocked) {
    return <LockScreen />;
  }

  if (!vault) {
    return <LandingView />;
  }

  return (
    <AppLayout>
      <MilestonePlaceholder />
    </AppLayout>
  );
}
