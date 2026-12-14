import { useState } from 'react';
import { BookOpen, Building2, ShieldCheck, Sliders } from 'lucide-react';
import { CatalogsEditorTab } from './CatalogsEditorTab';
import { ClinicalConfigTab } from './ClinicalConfigTab';
import { SchoolsClassesTab } from './SchoolsClassesTab';
import { VaultSecurityTab } from './VaultSecurityTab';

type SettingsSubTab = 'coffre' | 'ecoles' | 'config' | 'catalogues';

export function SettingsView() {
  const [subTab, setSubTab] = useState<SettingsSubTab>('coffre');

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Paramètres</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Fichier du carnet (.ortholock), archivage manuel BAnQ, gestion multi-écoles et réglages propres à votre CSS.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-md border border-slate-200 bg-white p-0.5 dark:border-slate-800 dark:bg-slate-900">
          {([
            ['coffre', 'Fichier du carnet & sécurité', ShieldCheck],
            ['ecoles', 'Écoles & Classes', Building2],
            ['config', 'Organisation', Sliders],
            ['catalogues', 'Catalogues', BookOpen],
          ] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition ${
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

      {subTab === 'coffre' && <VaultSecurityTab />}
      {subTab === 'ecoles' && <SchoolsClassesTab />}
      {subTab === 'config' && <ClinicalConfigTab />}
      {subTab === 'catalogues' && <CatalogsEditorTab />}
    </section>
  );
}
