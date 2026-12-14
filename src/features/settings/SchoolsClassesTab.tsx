import { useState, type FormEvent } from 'react';
import { Building2, Calendar, Plus, Trash2, Users } from 'lucide-react';
import type { ClasseTitulaire, Ecole, NiveauScolaire } from '../../types/schema';
import { useVaultStore } from '../../store/useVaultStore';

const NIVEAUX: NiveauScolaire[] = [
  'P4', 'P5', '1re', '2e', '3e', '4e', '5e', '6e', 'multiniveau', 'adaptation',
];

export function SchoolsClassesTab() {
  const vault = useVaultStore((s) => s.vault);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [ecoleNom, setEcoleNom] = useState('');
  const [ecoleCycle, setEcoleCycle] = useState<5 | 9 | 10>(5);

  const [clsEcoleId, setClsEcoleId] = useState(vault?.ecoles[0]?.id ?? '');
  const [clsGroupe, setClsGroupe] = useState('');
  const [clsNiveau, setClsNiveau] = useState<NiveauScolaire>('2e');
  const [clsTitulaire, setClsTitulaire] = useState('');

  if (!vault) return null;

  const activeYear = vault.anneesScolaires[0];
  const targetClsEcoleId = clsEcoleId || vault.ecoles[0]?.id || '';

  const handleAddEcole = (e: FormEvent) => {
    e.preventDefault();
    if (!ecoleNom.trim()) return;
    const created: Ecole = {
      id: `eco-${crypto.randomUUID().slice(0, 8)}`,
      nom: ecoleNom.trim(),
      cycleHoraireJours: ecoleCycle,
    };
    updateVault((curr) => ({ ...curr, ecoles: [...curr.ecoles, created] }));
    setEcoleNom('');
    showToast(`École « ${created.nom} » ajoutée.`, 'success');
  };

  const handleUpdateEcoleCycle = (id: string, cycle: 5 | 9 | 10) => {
    updateVault((curr) => ({
      ...curr,
      ecoles: curr.ecoles.map((e) => (e.id === id ? { ...e, cycleHoraireJours: cycle } : e)),
    }));
  };

  const handleDeleteEcole = (id: string) => {
    if (vault.ecoles.length <= 1) {
      showToast('Au moins une école doit demeurer active dans le coffre.', 'warning');
      return;
    }
    const used = vault.eleves.some((e) => e.ecoleId === id);
    if (used) {
      showToast('Impossible de supprimer une école contenant des élèves.', 'warning');
      return;
    }
    updateVault((curr) => ({
      ...curr,
      ecoles: curr.ecoles.filter((e) => e.id !== id),
      classesTitulaires: curr.classesTitulaires.filter((c) => c.ecoleId !== id),
    }));
  };

  const handleUpdateEtape = (numero: 1 | 2 | 3, field: 'dateDebut' | 'dateFin', value: string) => {
    if (!activeYear) return;
    updateVault((curr) => ({
      ...curr,
      anneesScolaires: curr.anneesScolaires.map((a) =>
        a.id === activeYear.id
          ? {
              ...a,
              etapes: a.etapes.map((et) => (et.numero === numero ? { ...et, [field]: value } : et)),
            }
          : a,
      ),
    }));
  };

  const handleAddClasse = (e: FormEvent) => {
    e.preventDefault();
    if (!clsGroupe.trim() || !clsTitulaire.trim() || !targetClsEcoleId) return;
    const created: ClasseTitulaire = {
      id: `cls-${crypto.randomUUID().slice(0, 8)}`,
      ecoleId: targetClsEcoleId,
      anneeId: activeYear?.id ?? '2026-2027',
      nomGroupe: clsGroupe.trim(),
      niveau: clsNiveau,
      nomTitulaire: clsTitulaire.trim(),
    };
    updateVault((curr) => ({ ...curr, classesTitulaires: [...curr.classesTitulaires, created] }));
    setClsGroupe('');
    setClsTitulaire('');
    showToast(`Classe ${created.nomGroupe} ajoutée.`, 'success');
  };

  const handleDeleteClasse = (id: string) => {
    if (vault.eleves.some((e) => e.classeActuelleId === id)) {
      showToast('Cette classe est assignée à au moins un élève.', 'warning');
      return;
    }
    updateVault((curr) => ({
      ...curr,
      classesTitulaires: curr.classesTitulaires.filter((c) => c.id !== id),
    }));
  };

  return (
    <div className="space-y-4">
      {/* Multi-écoles */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
          <Building2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Écoles & cycles horaires ({vault.ecoles.length})
        </h2>
        <form onSubmit={handleAddEcole} className="mt-3 flex flex-wrap gap-2">
          <input
            type="text"
            required
            value={ecoleNom}
            onChange={(e) => setEcoleNom(e.target.value)}
            placeholder="Nom de l’école (ex. École primaire des Pins)"
            className="min-w-[220px] flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
          <select
            value={ecoleCycle}
            onChange={(e) => setEcoleCycle(Number(e.target.value) as 5 | 9 | 10)}
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value={5}>Cycle 5 jours</option>
            <option value={9}>Cycle 9 jours</option>
            <option value={10}>Cycle 10 jours</option>
          </select>
          <button type="submit" className="inline-flex items-center gap-1 rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">
            <Plus className="h-3.5 w-3.5" /> Ajouter
          </button>
        </form>

        <div className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
          {vault.ecoles.map((ec) => (
            <div key={ec.id} className="flex items-center justify-between gap-2 py-2">
              <span className="font-medium text-slate-900 dark:text-slate-100">{ec.nom}</span>
              <div className="flex items-center gap-2">
                <select
                  value={ec.cycleHoraireJours}
                  onChange={(e) => handleUpdateEcoleCycle(ec.id, Number(e.target.value) as 5 | 9 | 10)}
                  className="rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value={5}>5 j</option>
                  <option value={9}>9 j</option>
                  <option value={10}>10 j</option>
                </select>
                <button type="button" onClick={() => handleDeleteEcole(ec.id)} className="text-slate-400 hover:text-rose-600" title="Supprimer">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Année scolaire & 3 étapes */}
      {activeYear && (
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold">
            <Calendar className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Année scolaire {activeYear.libelle} — Découpage des 3 étapes
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {activeYear.etapes.map((et) => (
              <div key={et.numero} className="rounded border border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-950">
                <div className="font-semibold text-slate-800 dark:text-slate-200">Étape {et.numero}</div>
                <div className="mt-1.5 space-y-1.5">
                  <input type="date" value={et.dateDebut} onChange={(e) => handleUpdateEtape(et.numero, 'dateDebut', e.target.value)} className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900" />
                  <input type="date" value={et.dateFin} onChange={(e) => handleUpdateEtape(et.numero, 'dateFin', e.target.value)} className="w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Classes titulaires */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
          <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Classes titulaires ({vault.classesTitulaires.length})
        </h2>
        <form onSubmit={handleAddClasse} className="mt-3 grid gap-2 sm:grid-cols-12">
          <select value={targetClsEcoleId} onChange={(e) => setClsEcoleId(e.target.value)} className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-950">
            {vault.ecoles.map((ec) => <option key={ec.id} value={ec.id}>{ec.nom}</option>)}
          </select>
          <input type="text" required value={clsGroupe} onChange={(e) => setClsGroupe(e.target.value)} placeholder="Gr. (ex. 203)" className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-950" />
          <select value={clsNiveau} onChange={(e) => setClsNiveau(e.target.value as NiveauScolaire)} className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-950">
            {NIVEAUX.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <input type="text" required value={clsTitulaire} onChange={(e) => setClsTitulaire(e.target.value)} placeholder="Nom de l’enseignant titulaire" className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-950" />
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 sm:col-span-2">
            <Plus className="h-3.5 w-3.5" /> Ajouter
          </button>
        </form>

        <div className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
          {vault.classesTitulaires.map((cls) => {
            const ec = vault.ecoles.find((e) => e.id === cls.ecoleId);
            return (
              <div key={cls.id} className="flex items-center justify-between gap-2 py-2">
                <div>
                  <strong className="font-mono text-slate-900 dark:text-slate-100">Gr. {cls.nomGroupe}</strong>{' '}
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] dark:bg-slate-800">{cls.niveau}</span>{' '}
                  <span className="text-slate-600 dark:text-slate-400">— {cls.nomTitulaire}</span>
                  {ec && <span className="ml-2 text-[11px] text-slate-400">({ec.nom})</span>}
                </div>
                <button type="button" onClick={() => handleDeleteClasse(cls.id)} className="text-slate-400 hover:text-rose-600" title="Supprimer">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
