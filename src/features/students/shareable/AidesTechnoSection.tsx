import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, History, Laptop, Plus, Trash2 } from 'lucide-react';
import type { AideTechnologique, Eleve } from '../../../types/schema';
import { computeStudentPriorInterventions } from '../../../services/cbmMath';
import { formatDateFrCa, todayIsoDate } from '../../../services/sessionSelectors';
import { useVaultStore } from '../../../store/useVaultStore';
import { detectThirdPartyNames } from '../../../utils/antiTiers';
import { AntiTiersBanner } from '../../../components/common/AntiTiersBanner';

const FONCTIONS_AIDE_SUGGESTIONS = [
  'Synthèse vocale',
  'Prédiction de mots',
  'Mise en évidence du mot lu',
  'Correcteur orthographique/grammatical',
  'Dictée vocale',
  'Dictionnaire visuel',
];

interface AidesTechnoSectionProps {
  eleve: Eleve;
}

export function AidesTechnoSection({ eleve }: AidesTechnoSectionProps) {
  const vault = useVaultStore((s) => s.vault);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [logiciel, setLogiciel] = useState('');
  const [fonctions, setFonctions] = useState<string[]>(['Synthèse vocale']);
  const [statut, setStatut] = useState<'essai' | 'valide'>('essai');
  const [dateDebut, setDateDebut] = useState(todayIsoDate());
  const [notesTransfert, setNotesTransfert] = useState('');

  const antiTiers = useMemo(
    () => detectThirdPartyNames(notesTransfert, eleve.id, vault?.eleves ?? []),
    [notesTransfert, eleve.id, vault?.eleves],
  );

  const priorSummary = useMemo(() => {
    if (!vault) return null;
    return computeStudentPriorInterventions(
      eleve.id,
      vault.inscriptions,
      vault.dispositifs,
      vault.seances,
      vault.participations,
      vault.historiquesPaliers,
    );
  }, [vault, eleve.id]);

  if (!vault || !priorSummary) return null;

  const toggleFonction = (fn: string) => {
    setFonctions((prev) =>
      prev.includes(fn) ? (prev.length > 1 ? prev.filter((f) => f !== fn) : prev) : [...prev, fn],
    );
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!logiciel.trim()) return;
    const item: AideTechnologique = {
      id: `at-${crypto.randomUUID().slice(0, 8)}`,
      logiciel: logiciel.trim(),
      fonctionsAide: [...fonctions],
      statut,
      dateDebut,
      notesTransfert: notesTransfert.trim() || undefined,
    };
    updateVault((curr) => ({
      ...curr,
      eleves: curr.eleves.map((el) =>
        el.id === eleve.id ? { ...el, aidesTechno: [...el.aidesTechno, item] } : el,
      ),
    }));
    setLogiciel('');
    setNotesTransfert('');
    showToast(`Aide technologique « ${item.logiciel} » ajoutée.`, 'success');
  };

  const handleToggleStatus = (aideId: string) => {
    updateVault((curr) => ({
      ...curr,
      eleves: curr.eleves.map((el) =>
        el.id === eleve.id
          ? {
              ...el,
              aidesTechno: el.aidesTechno.map((a) =>
                a.id === aideId ? { ...a, statut: a.statut === 'essai' ? 'valide' : 'essai' } : a,
              ),
            }
          : el,
      ),
    }));
  };

  const handleRemove = (aideId: string) => {
    updateVault((curr) => ({
      ...curr,
      eleves: curr.eleves.map((el) =>
        el.id === eleve.id
          ? { ...el, aidesTechno: el.aidesTechno.filter((a) => a.id !== aideId) }
          : el,
      ),
    }));
  };

  return (
    <div className="rounded-lg border border-emerald-200 bg-white p-4 dark:border-emerald-900 dark:bg-slate-900">
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
        <Laptop className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
        Aides technologiques (logiciel vs fonctions d’aide)
      </h3>

      {/* Historique factuel des interventions préalables (exigence primaire avant aides techno) */}
      <div className="mt-2.5 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
          <History className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          Interventions préalables réalisées (trame pour l’Avis orthopédagogique)
        </div>
        <p className="mt-1 tabular-nums text-slate-600 dark:text-slate-400">
          <strong>{priorSummary.dispositifsCount}</strong> dispositif{priorSummary.dispositifsCount > 1 ? 's' : ''} ·{' '}
          <strong>{priorSummary.seancesRecues}</strong> séance{priorSummary.seancesRecues > 1 ? 's' : ''} reçue{priorSummary.seancesRecues > 1 ? 's' : ''} ·{' '}
          {priorSummary.absencesEleve} abs. élève · {priorSummary.annulationsEcole} annulation{priorSummary.annulationsEcole > 1 ? 's' : ''} scolaire{priorSummary.annulationsEcole > 1 ? 's' : ''}.
        </p>
        {priorSummary.paliersSummary.length > 0 && (
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-slate-500 dark:text-slate-400">
            {priorSummary.paliersSummary.map((line) => <li key={line}>{line}</li>)}
          </ul>
        )}
      </div>

      {/* Liste des aides techno */}
      {eleve.aidesTechno.length > 0 && (
        <div className="mt-3 space-y-2">
          {eleve.aidesTechno.map((a) => (
            <div key={a.id} className="rounded-md border border-emerald-200/80 bg-emerald-50/30 p-3 text-xs dark:border-emerald-900 dark:bg-emerald-950/20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-slate-900 dark:text-slate-100">{a.logiciel}</strong>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(a.id)}
                    title="Basculer entre Essai et Validé"
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium ${
                      a.statut === 'valide'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {a.statut === 'valide' && <CheckCircle2 className="h-3 w-3" />}
                    {a.statut === 'valide' ? 'Validé' : 'En essai'}
                  </button>
                  <span className="font-mono text-[11px] text-slate-500">
                    depuis {formatDateFrCa(a.dateDebut)}
                  </span>
                </div>
                <button type="button" onClick={() => handleRemove(a.id)} className="text-slate-400 hover:text-rose-600" title="Retirer">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {a.fonctionsAide.map((fn) => (
                  <span key={fn} className="rounded bg-white px-2 py-0.5 text-[11px] text-emerald-800 ring-1 ring-emerald-200 dark:bg-slate-900 dark:text-emerald-300 dark:ring-emerald-800">
                    {fn}
                  </span>
                ))}
              </div>
              {a.notesTransfert && (
                <p className="mt-1.5 text-slate-700 dark:text-slate-300">{a.notesTransfert}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Formulaire d'ajout distinguant logiciel et fonctions d'aide */}
      <form onSubmit={handleAdd} className="mt-3 space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        <div className="grid gap-2 sm:grid-cols-4">
          <input
            type="text"
            required
            value={logiciel}
            onChange={(e) => setLogiciel(e.target.value)}
            placeholder="Logiciel (ex. WordQ, Lexibar, Antidote)"
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
          />
          <select
            value={statut}
            onChange={(e) => setStatut(e.target.value as 'essai' | 'valide')}
            className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="essai">En essai</option>
            <option value="valide">Validé</option>
          </select>
          <input
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            className="rounded border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          {FONCTIONS_AIDE_SUGGESTIONS.map((fn) => (
            <button
              key={fn}
              type="button"
              onClick={() => toggleFonction(fn)}
              className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                fonctions.includes(fn)
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {fn}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={notesTransfert}
            onChange={(e) => setNotesTransfert(e.target.value)}
            placeholder="Notes de transfert en classe (partageables, sans nom de tiers)…"
            className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
          <button type="submit" className="inline-flex items-center gap-1 rounded bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800">
            <Plus className="h-3.5 w-3.5" /> Ajouter
          </button>
        </div>
        <AntiTiersBanner matches={antiTiers} discreetMode={discreetMode} />
      </form>
    </div>
  );
}
