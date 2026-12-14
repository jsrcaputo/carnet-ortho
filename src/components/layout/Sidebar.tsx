import { BookOpen, ChevronLeft, ChevronRight, LogOut } from 'lucide-react';
import { useVaultStore } from '../../store/useVaultStore';
import { getNavItems } from './navItems';

export function Sidebar() {
  const vault = useVaultStore((s) => s.vault);
  const activeView = useVaultStore((s) => s.activeView);
  const setActiveView = useVaultStore((s) => s.setActiveView);
  const collapsed = useVaultStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useVaultStore((s) => s.toggleSidebar);
  const sessionPosteMode = useVaultStore((s) => s.sessionPosteMode);
  const closeVault = useVaultStore((s) => s.closeVault);

  if (!vault) return null;

  const navItems = getNavItems(vault.parametres.modeOrganisation);
  const modeLabel =
    vault.parametres.modeOrganisation === 'rai_vagues'
      ? 'Mode RàI'
      : vault.parametres.modeOrganisation === 'continu_retrait'
        ? 'Suivi continu'
        : 'Hybride';

  return (
    <aside
      className={`no-print hidden shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-150 md:flex dark:border-slate-800 dark:bg-slate-900 ${
        collapsed ? 'w-14' : 'w-56'
      }`}
    >
      {/* En-tête identité Carnet Ortho */}
      <div className="flex h-12 items-center justify-between border-b border-slate-200 px-3 dark:border-slate-800">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-white">
            <BookOpen className="h-4 w-4" />
          </span>
          {!collapsed && (
            <span className="truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Carnet Ortho
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={toggleSidebar}
          title={collapsed ? 'Déplier le menu' : 'Replier le menu'}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation 5 vues — 1 seul état actif Indigo */}
      <nav aria-label="Navigation principale" className="flex-1 space-y-0.5 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              title={collapsed ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={`flex w-full items-center gap-2.5 border-l-2 px-3 py-2 text-left text-sm transition ${
                isActive
                  ? 'border-indigo-600 bg-indigo-50 font-medium text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Pied minimal : mode actif, type de poste et fermeture sécurisée */}
      <div className="border-t border-slate-200 p-2.5 dark:border-slate-800">
        {!collapsed && (
          <div className="mb-2 flex items-center justify-between px-1 text-[11px] text-slate-500 dark:text-slate-400">
            <span>{modeLabel}</span>
            <span className="font-mono">
              {sessionPosteMode === 'partage_ram' ? 'RAM' : 'Local'}
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={closeVault}
          title="Fermer le carnet et purger la mémoire"
          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          {!collapsed && <span>Fermer le carnet</span>}
        </button>
      </div>
    </aside>
  );
}
