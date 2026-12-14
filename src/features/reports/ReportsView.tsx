import { useEffect, useState } from 'react';
import { BarChart3, FileText, MessageSquare } from 'lucide-react';
import { useNavContextStore } from '../../store/useNavContextStore';
import { BilansTab } from './BilansTab';
import { CollaborationTab } from './CollaborationTab';
import { DirectionStatsTab } from './DirectionStatsTab';

type ReportsSubTab = 'bilans' | 'concertation' | 'stats';

export function ReportsView() {
  const launchRequest = useNavContextStore((s) => s.bilanLaunchRequest);
  const [subTab, setSubTab] = useState<ReportsSubTab>('bilans');

  useEffect(() => {
    if (launchRequest) setSubTab('bilans');
  }, [launchRequest]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Bilans & Suivi</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Espace « à froid » : bilans partageables, Avis aides technologiques, SPI, concertation et statistiques anonymisées.
          </p>
        </div>

        <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5 dark:border-slate-800 dark:bg-slate-900">
          {([
            ['bilans', 'Bilans & Exports', FileText],
            ['concertation', 'Concertation & Palier 1', MessageSquare],
            ['stats', 'Stats direction', BarChart3],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition ${
                subTab === id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'bilans' && <BilansTab />}
      {subTab === 'concertation' && <CollaborationTab />}
      {subTab === 'stats' && <DirectionStatsTab />}
    </section>
  );
}
