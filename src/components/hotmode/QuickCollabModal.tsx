import { useEffect, useState, type FormEvent } from 'react';
import { Lock, MessageSquare, Share2, X } from 'lucide-react';
import type { JournalCollaboration, TypeInterlocuteur } from '../../types/schema';
import { getStudentDisplayName, todayIsoDate } from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';

const INTERLOCUTEURS: Array<{ id: TypeInterlocuteur; label: string }> = [
  { id: 'titulaire', label: 'Titulaire' },
  { id: 'parent', label: 'Parent' },
  { id: 'direction', label: 'Direction' },
  { id: 'orthophoniste', label: 'Orthophoniste' },
  { id: 'psychologue', label: 'Psychologue' },
  { id: 'tes', label: 'T.E.S.' },
  { id: 'autre', label: 'Autre' },
];

export function QuickCollabModal() {
  const vault = useVaultStore((s) => s.vault);
  const open = useVaultStore((s) => s.quickCollabOpen);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const closeQuickCollab = useVaultStore((s) => s.closeQuickCollab);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [ecoleId, setEcoleId] = useState('');
  const [classeId, setClasseId] = useState('');
  const [eleveId, setEleveId] = useState('');
  const [date, setDate] = useState(todayIsoDate());
  const [interlocuteurs, setInterlocuteurs] = useState<TypeInterlocuteur[]>(['titulaire']);
  const [objet, setObjet] = useState('');
  const [resume, setResume] = useState('');
  const [suiviPrevu, setSuiviPrevu] = useState('');
  const [zoneConfidentielle, setZoneConfidentielle] = useState(false);

  useEffect(() => {
    if (!open || !vault) return;
    setEcoleId(selectedEcoleId !== 'toutes' ? selectedEcoleId : (vault.ecoles[0]?.id ?? ''));
    setClasseId('');
    setEleveId('');
    setDate(todayIsoDate());
    setInterlocuteurs(['titulaire']);
    setObjet('');
    setResume('');
    setSuiviPrevu('');
    setZoneConfidentielle(false);
  }, [open, vault, selectedEcoleId]);

  if (!open || !vault) return null;

  const schoolClasses = vault.classesTitulaires.filter((c) => c.ecoleId === ecoleId);
  const schoolStudents = vault.eleves.filter((e) => !e.statutArchive && e.ecoleId === ecoleId);

  const toggleInterlocuteur = (id: TypeInterlocuteur) => {
    setInterlocuteurs((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((item) => item !== id) : prev) : [...prev, id],
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!ecoleId || !objet.trim() || !resume.trim()) return;
    const eleve = vault.eleves.find((el) => el.id === eleveId);
    const entry: JournalCollaboration = {
      id: `col-${crypto.randomUUID().slice(0, 8)}`,
      ecoleId,
      eleveId: eleve?.id,
      classeId: eleve?.classeActuelleId ?? (classeId || undefined),
      date,
      interlocuteurs,
      objet: objet.trim(),
      resume: resume.trim(),
      suiviPrevu: suiviPrevu.trim() || undefined,
      zoneConfidentielle,
    };
    updateVault((curr) => ({ ...curr, journalCollaboration: [entry, ...curr.journalCollaboration] }));
    showToast('Concertation consignée au journal de collaboration.', 'success');
    closeQuickCollab();
  };

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <MessageSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Nouvelle entrée — Journal de concertation
          </h2>
          <button type="button" onClick={closeQuickCollab} className="text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              École
              <select
                value={ecoleId}
                onChange={(e) => { setEcoleId(e.target.value); setClasseId(''); setEleveId(''); }}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {vault.ecoles.map((ec) => <option key={ec.id} value={ec.id}>{ec.nom}</option>)}
              </select>
            </label>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Date
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Élève (facultatif — vide = Palier 1)
              <select
                value={eleveId}
                onChange={(e) => {
                  const id = e.target.value;
                  setEleveId(id);
                  const found = schoolStudents.find((el) => el.id === id);
                  if (found) setClasseId(found.classeActuelleId);
                }}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">Soutien-conseil classe / général</option>
                {schoolStudents.map((el) => (
                  <option key={el.id} value={el.id}>{getStudentDisplayName(el, discreetMode)}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Classe titulaire (facultatif)
              <select
                value={classeId}
                onChange={(e) => setClasseId(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">Aucune classe précise</option>
                {schoolClasses.map((c) => (
                  <option key={c.id} value={c.id}>Gr. {c.nomGroupe} ({c.niveau})</option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">Interlocuteurs</span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {INTERLOCUTEURS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleInterlocuteur(item.id)}
                  className={`rounded border px-2 py-1 text-xs font-medium transition ${
                    interlocuteurs.includes(item.id)
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Objet
            <input
              type="text"
              required
              value={objet}
              onChange={(e) => setObjet(e.target.value)}
              placeholder="Ex. Rôle-conseil transfert lecture en classe 201"
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Résumé de l’échange
            <textarea
              rows={3}
              required
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Suivi prévu (facultatif)
            <input
              type="text"
              value={suiviPrevu}
              onChange={(e) => setSuiviPrevu(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setZoneConfidentielle(false)}
              className={`flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium ${
                !zoneConfidentielle
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-slate-200 text-slate-500 dark:border-slate-700'
              }`}
            >
              <Share2 className="h-3.5 w-3.5" /> Zone Partageable
            </button>
            <button
              type="button"
              onClick={() => setZoneConfidentielle(true)}
              className={`flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium ${
                zoneConfidentielle
                  ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'border-slate-200 text-slate-500 dark:border-slate-700'
              }`}
            >
              <Lock className="h-3.5 w-3.5" /> Zone Bleue (Confidentiel)
            </button>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={closeQuickCollab} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300">
            Annuler
          </button>
          <button type="submit" className="rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">
            Enregistrer
          </button>
        </div>
      </form>
    </div>
  );
}
