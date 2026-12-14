import { useState, type FormEvent } from 'react';
import { Activity, BookOpen, Lock, Plus, Trash2 } from 'lucide-react';
import type {
  CibleApprentissage,
  DefinitionMesure,
  DomaineOrtho,
  TypeMesure,
  UniteMesure,
} from '../../types/schema';
import { DOMAINES_ORTHO } from '../../data/defaultsQuebec';
import { useVaultStore } from '../../store/useVaultStore';

export function CatalogsEditorTab() {
  const vault = useVaultStore((s) => s.vault);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [cibleDomaine, setCibleDomaine] = useState<DomaineOrtho>('lecture');
  const [cibleSousDom, setCibleSousDom] = useState('');
  const [cibleLibelle, setCibleLibelle] = useState('');
  const [cibleRefPDA, setCibleRefPDA] = useState('');

  const [mesNom, setMesNom] = useState('');
  const [mesType, setMesType] = useState<TypeMesure>('pistage');
  const [mesDomaine, setMesDomaine] = useState<DomaineOrtho>('lecture');
  const [mesUnite, setMesUnite] = useState<UniteMesure>('mcpm');
  const [mesDenom, setMesDenom] = useState('');
  const [mesSens, setMesSens] = useState<'haut' | 'bas'>('haut');
  const [mesNormalise, setMesNormalise] = useState(false);

  if (!vault) return null;

  const domainCibles = vault.cibles.filter((c) => c.domaine === cibleDomaine);

  const handleAddCible = (e: FormEvent) => {
    e.preventDefault();
    if (!cibleLibelle.trim()) return;
    const item: CibleApprentissage = {
      id: `cus-${crypto.randomUUID().slice(0, 8)}`,
      domaine: cibleDomaine,
      sousDomaine: cibleSousDom.trim() || 'Cible maison',
      libelle: cibleLibelle.trim(),
      cyclesCibles: ['cycle1', 'cycle2', 'cycle3'],
      refPDA_optionnelle: cibleRefPDA.trim() || undefined,
      estPersonnalisee: true,
    };
    updateVault((curr) => ({ ...curr, cibles: [...curr.cibles, item] }));
    setCibleSousDom('');
    setCibleLibelle('');
    setCibleRefPDA('');
    showToast('Cible ajoutée au catalogue.', 'success');
  };

  const handleAddMesure = (e: FormEvent) => {
    e.preventDefault();
    if (!mesNom.trim()) return;
    const created: DefinitionMesure = {
      id: `mes-${crypto.randomUUID().slice(0, 8)}`,
      nom: mesNom.trim(),
      type: mesType,
      domaine: mesDomaine,
      unite: mesUnite,
      denominateurDefaut: mesUnite === 'score_brut' && mesDenom ? Number(mesDenom) : undefined,
      sensPositif: mesSens,
      estNormalise: mesNormalise || mesType === 'normalise',
      seuilsParNiveau: {},
    };
    updateVault((curr) => ({ ...curr, definitionsMesures: [...curr.definitionsMesures, created] }));
    setMesNom('');
    setMesDenom('');
    setMesNormalise(false);
    showToast(`Définition de mesure « ${created.nom} » ajoutée.`, 'success');
  };

  return (
    <div className="space-y-4">
      {/* Catalogue DefinitionMesure (pistage, dépistage V2, normalisé, tâche maison) */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
          <Activity className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Catalogue des sondes et mesures ({vault.definitionsMesures.length})
        </h2>

        <form onSubmit={handleAddMesure} className="mt-3 space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <div className="grid gap-2 sm:grid-cols-12">
            <input type="text" required value={mesNom} onChange={(e) => setMesNom(e.target.value)} placeholder="Nom de la sonde ou épreuve…" className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs sm:col-span-5 dark:border-slate-700 dark:bg-slate-900" />
            <select value={mesType} onChange={(e) => setMesType(e.target.value as TypeMesure)} className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900">
              <option value="pistage">Pistage</option>
              <option value="depistage">Dépistage (V2)</option>
              <option value="normalise">Normalisé</option>
              <option value="tache_maison">Tâche maison</option>
            </select>
            <select value={mesDomaine} onChange={(e) => setMesDomaine(e.target.value as DomaineOrtho)} className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900">
              {DOMAINES_ORTHO.map((d) => <option key={d.id} value={d.id}>{d.libelleCourt}</option>)}
            </select>
            <select value={mesUnite} onChange={(e) => setMesUnite(e.target.value as UniteMesure)} className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-900">
              <option value="mcpm">MCPM</option>
              <option value="pct">Pourcentage (%)</option>
              <option value="score_brut">Score brut (x/y)</option>
              <option value="centile">Rang centile</option>
              <option value="ecart_type">Écart-type</option>
              <option value="sec">Temps (sec)</option>
              <option value="qualitatif">Qualitatif</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              {mesUnite === 'score_brut' && (
                <input type="number" min={1} value={mesDenom} onChange={(e) => setMesDenom(e.target.value)} placeholder="Dénominateur (ex. 20)" className="w-36 rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900" />
              )}
              <select value={mesSens} onChange={(e) => setMesSens(e.target.value as 'haut' | 'bas')} className="rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900">
                <option value="haut">Progrès vers le haut (↑)</option>
                <option value="bas">Progrès vers le bas (↓, ex. temps)</option>
              </select>
              <label className="flex cursor-pointer items-center gap-1.5 text-blue-800 dark:text-blue-300">
                <input type="checkbox" checked={mesNormalise || mesType === 'normalise'} onChange={(e) => setMesNormalise(e.target.checked)} className="rounded border-blue-400 text-blue-600" />
                Protocole normalisé (Zone Bleue — non exportable)
              </label>
            </div>
            <button type="submit" className="inline-flex items-center gap-1 rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">
              <Plus className="h-3.5 w-3.5" /> Ajouter mesure
            </button>
          </div>
        </form>

        <div className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
          {vault.definitionsMesures.map((def) => (
            <div key={def.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-slate-900 dark:text-slate-100">{def.nom}</strong>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] dark:bg-slate-800">{def.type} · {def.unite}</span>
                {def.estNormalise && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                    <Lock className="h-2.5 w-2.5" /> Non exportable
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (vault.mesuresEleves.some((m) => m.definitionId === def.id)) {
                    showToast('Cette mesure est déjà utilisée dans des dossiers élèves.', 'warning');
                    return;
                  }
                  updateVault((curr) => ({ ...curr, definitionsMesures: curr.definitionsMesures.filter((d) => d.id !== def.id) }));
                }}
                className="text-slate-400 hover:text-rose-600"
                title="Supprimer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Catalogue CibleApprentissage */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold">
            <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Catalogue des cibles d’apprentissage ({vault.cibles.length})
          </h2>
          <select value={cibleDomaine} onChange={(e) => setCibleDomaine(e.target.value as DomaineOrtho)} className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-950">
            {DOMAINES_ORTHO.map((d) => <option key={d.id} value={d.id}>{d.libelle}</option>)}
          </select>
        </div>

        <form onSubmit={handleAddCible} className="mt-3 grid gap-2 sm:grid-cols-12">
          <input type="text" value={cibleSousDom} onChange={(e) => setCibleSousDom(e.target.value)} placeholder="Sous-domaine" className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-950" />
          <input type="text" required value={cibleLibelle} onChange={(e) => setCibleLibelle(e.target.value)} placeholder="Nouvelle cible observable…" className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs sm:col-span-5 dark:border-slate-700 dark:bg-slate-950" />
          <input type="text" value={cibleRefPDA} onChange={(e) => setCibleRefPDA(e.target.value)} placeholder="Réf. PDA (opt.)" className="rounded border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-950" />
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 sm:col-span-2">
            <Plus className="h-3.5 w-3.5" /> Ajouter
          </button>
        </form>

        <div className="mt-3 max-h-60 divide-y divide-slate-100 overflow-y-auto text-xs dark:divide-slate-800">
          {domainCibles.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-2 py-1.5">
              <div>
                <span className="font-medium text-slate-900 dark:text-slate-100">{c.libelle}</span>{' '}
                <span className="text-[11px] text-slate-500">({c.sousDomaine})</span>
                {c.refPDA_optionnelle && <span className="ml-1.5 font-mono text-[10px] text-slate-400">{c.refPDA_optionnelle}</span>}
              </div>
              {c.estPersonnalisee && (
                <button
                  type="button"
                  onClick={() => updateVault((curr) => ({ ...curr, cibles: curr.cibles.filter((item) => item.id !== c.id) }))}
                  className="text-slate-400 hover:text-rose-600"
                  title="Supprimer cette cible maison"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
