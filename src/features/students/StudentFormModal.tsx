import { useEffect, useState, type FormEvent } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import type { Eleve, HistoriquePalier, PalierRAI } from '../../types/schema';
import { todayIsoDate } from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';

interface StudentFormModalProps {
  open: boolean;
  editing: Eleve | null;
  onClose: () => void;
  onSaved?: (eleveId: string) => void;
}

interface StudentDraft {
  prenom: string;
  nom: string;
  ecoleId: string;
  classeId: string;
  consentStatut: Eleve['consentementEclaire']['statut'];
  aPI: boolean;
  dateRevisionPI: string;
  palierInitial: PalierRAI;
  extSource: string;
  extResume: string;
}

const EMPTY_DRAFT: StudentDraft = {
  prenom: '', nom: '', ecoleId: '', classeId: '', consentStatut: 'en_attente',
  aPI: false, dateRevisionPI: '', palierInitial: 2, extSource: '', extResume: '',
};

function nextDiscreetCode(eleves: Eleve[]): string {
  const nums = eleves
    .map((e) => Number(e.codeDiscret.replace(/\D/g, '')))
    .filter((n) => !Number.isNaN(n));
  return `ÉL-${String((nums.length > 0 ? Math.max(...nums) : 0) + 1).padStart(3, '0')}`;
}

export function StudentFormModal({ open, editing, onClose, onSaved }: StudentFormModalProps) {
  const vault = useVaultStore((s) => s.vault);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [form, setForm] = useState<StudentDraft>(EMPTY_DRAFT);

  useEffect(() => {
    if (!open || !vault) return;
    if (editing) {
      setForm({
        ...EMPTY_DRAFT,
        prenom: editing.prenom,
        nom: editing.nom,
        ecoleId: editing.ecoleId,
        classeId: editing.classeActuelleId,
        consentStatut: editing.consentementEclaire.statut,
        aPI: editing.aPlanIntervention,
        dateRevisionPI: editing.dateRevisionPI ?? '',
      });
    } else {
      const defEcole = selectedEcoleId !== 'toutes' ? selectedEcoleId : (vault.ecoles[0]?.id ?? '');
      const defClasse = vault.classesTitulaires.find((c) => c.ecoleId === defEcole)?.id ?? '';
      setForm({ ...EMPTY_DRAFT, ecoleId: defEcole, classeId: defClasse });
    }
  }, [open, editing, vault, selectedEcoleId]);

  if (!open || !vault) return null;

  const schoolClasses = vault.classesTitulaires.filter((c) => c.ecoleId === form.ecoleId);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.prenom.trim() || !form.nom.trim()) return;

    const optionalExt =
      form.extSource.trim() && form.extResume.trim()
        ? [{
            id: `ext-${crypto.randomUUID().slice(0, 8)}`,
            sourceProfessionnelle: form.extSource.trim(),
            dateDocument: todayIsoDate(),
            resume: form.extResume.trim(),
          }]
        : [];

    const buildConsent = (prevDate?: string) => ({
      statut: form.consentStatut,
      date: form.consentStatut === 'signe' ? (prevDate ?? todayIsoDate()) : prevDate,
    });

    if (editing) {
      updateVault((curr) => ({
        ...curr,
        eleves: curr.eleves.map((el) =>
          el.id === editing.id
            ? {
                ...el,
                prenom: form.prenom.trim(),
                nom: form.nom.trim(),
                ecoleId: form.ecoleId,
                classeActuelleId: form.classeId || el.classeActuelleId,
                consentementEclaire: buildConsent(el.consentementEclaire.date),
                aPlanIntervention: form.aPI,
                dateRevisionPI: form.aPI ? (form.dateRevisionPI || undefined) : undefined,
                infosExternesRecues: [...optionalExt, ...el.infosExternesRecues],
              }
            : el,
        ),
      }));
      showToast('Dossier élève mis à jour.', 'success');
      onSaved?.(editing.id);
    } else {
      const newId = `el-${crypto.randomUUID().slice(0, 8)}`;
      const created: Eleve = {
        id: newId,
        codeDiscret: nextDiscreetCode(vault.eleves),
        prenom: form.prenom.trim(),
        nom: form.nom.trim(),
        ecoleId: form.ecoleId,
        classeActuelleId: form.classeId || schoolClasses[0]?.id || '',
        consentementEclaire: buildConsent(),
        aPlanIntervention: form.aPI,
        dateRevisionPI: form.aPI ? (form.dateRevisionPI || undefined) : undefined,
        aidesTechno: [],
        adaptationsPI: [],
        infosExternesRecues: optionalExt,
        blocsHabiletesActifs: ['lecture'],
        statutArchive: false,
      };
      const initialTier: HistoriquePalier = {
        id: `hp-${crypto.randomUUID().slice(0, 8)}`,
        eleveId: newId,
        domaine: 'lecture',
        palier: form.palierInitial,
        dateDebut: todayIsoDate(),
        dateFin: null,
        motifTransition: 'Ouverture du dossier orthopédagogique',
      };
      updateVault((curr) => ({
        ...curr,
        eleves: [...curr.eleves, created],
        historiquesPaliers: [...curr.historiquesPaliers, initialTier],
      }));
      showToast(`Élève ajouté (${created.codeDiscret}).`, 'success');
      onSaved?.(newId);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-xs">
      <form onSubmit={handleSubmit} className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
          <h2 className="text-sm font-semibold">
            {editing ? `Modifier le dossier (${editing.codeDiscret})` : 'Nouvel élève'}
          </h2>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="h-4 w-4" /></button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Prénom
              <input type="text" required autoFocus value={form.prenom} onChange={(e) => setForm((f) => ({ ...f, prenom: e.target.value }))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950" />
            </label>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Nom
              <input type="text" required value={form.nom} onChange={(e) => setForm((f) => ({ ...f, nom: e.target.value }))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950" />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              École
              <select
                value={form.ecoleId}
                onChange={(e) => {
                  const nextEc = e.target.value;
                  setForm((f) => ({ ...f, ecoleId: nextEc, classeId: vault.classesTitulaires.find((c) => c.ecoleId === nextEc)?.id ?? '' }));
                }}
                className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {vault.ecoles.map((ec) => <option key={ec.id} value={ec.id}>{ec.nom}</option>)}
              </select>
            </label>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Classe titulaire
              <select value={form.classeId} onChange={(e) => setForm((f) => ({ ...f, classeId: e.target.value }))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950">
                {schoolClasses.length === 0 ? <option value="">Aucune classe définie</option> : schoolClasses.map((c) => <option key={c.id} value={c.id}>{c.nomGroupe} ({c.niveau}) — {c.nomTitulaire}</option>)}
              </select>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Consentement éclairé
              <select value={form.consentStatut} onChange={(e) => setForm((f) => ({ ...f, consentStatut: e.target.value as Eleve['consentementEclaire']['statut'] }))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950">
                <option value="non_demande">Non demandé</option>
                <option value="en_attente">En attente</option>
                <option value="signe">Signé</option>
                <option value="refuse">Refusé</option>
              </select>
            </label>
            {!editing && (
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Palier initial (Lecture)
                <select value={form.palierInitial} onChange={(e) => setForm((f) => ({ ...f, palierInitial: Number(e.target.value) as PalierRAI }))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950">
                  <option value={1}>Palier 1 (Prévention)</option>
                  <option value={2}>Palier 2 (Ciblé)</option>
                  <option value={3}>Palier 3 (Intensif)</option>
                </select>
              </label>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-2 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-950">
              <input type="checkbox" checked={form.aPI} onChange={(e) => setForm((f) => ({ ...f, aPI: e.target.checked }))} className="rounded border-slate-300 text-indigo-600" />
              Plan d’intervention (PI) actif
            </label>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Révision PI (optionnel)
              <input type="date" disabled={!form.aPI} value={form.dateRevisionPI} onChange={(e) => setForm((f) => ({ ...f, dateRevisionPI: e.target.value }))} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950" />
            </label>
          </div>

          <div className="rounded-md border border-blue-200 bg-blue-50/50 p-3 dark:border-blue-900 dark:bg-blue-950/30">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900 dark:text-blue-200">
              <ShieldAlert className="h-3.5 w-3.5" /> Conclusion/diagnostic externe (source professionnelle)
            </div>
            <p className="mt-0.5 text-[11px] text-blue-800/80 dark:text-blue-300/80">
              Loi 21 : aucun diagnostic posé par l’orthopédagogue (source externe obligatoire).
            </p>
            <input type="text" value={form.extSource} onChange={(e) => setForm((f) => ({ ...f, extSource: e.target.value }))} placeholder="Source pro (ex. Orthophoniste OOAQ, Médecin)" className="mt-2 w-full rounded border border-blue-200 bg-white px-2.5 py-1.5 text-xs dark:border-blue-900 dark:bg-slate-950" />
            <input type="text" value={form.extResume} onChange={(e) => setForm((f) => ({ ...f, extResume: e.target.value }))} placeholder="Résumé des conclusions / recommandations externes reçues…" className="mt-1.5 w-full rounded border border-blue-200 bg-white px-2.5 py-1.5 text-xs dark:border-blue-900 dark:bg-slate-950" />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
          <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300">Annuler</button>
          <button type="submit" className="rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">{editing ? 'Enregistrer' : 'Créer le dossier'}</button>
        </div>
      </form>
    </div>
  );
}
