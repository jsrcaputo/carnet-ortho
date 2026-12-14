import { useVaultStore } from '../../store/useVaultStore';
import { getNavItems } from './navItems';

export function MobileNav() {
  const vault = useVaultStore((s) => s.vault);
  const activeView = useVaultStore((s) => s.activeView);
  const setActiveView = useVaultStore((s) => s.setActiveView);

  if (!vault) return null;

  const navItems = getNavItems(vault.parametres.modeOrganisation);

  return (
    <nav
      aria-label="Navigation mobile"
      className="no-print fixed right-0 bottom-0 left-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white md:hidden dark:border-slate-800 dark:bg-slate-900"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveView(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 border-t-2 py-2 text-[10px] font-medium transition ${
              isActive
                ? 'border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300'
                : 'border-transparent text-slate-500 dark:text-slate-400'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="truncate">{item.shortLabel}</span>
          </button>
        );
      })}
    </nav>
  );
}
