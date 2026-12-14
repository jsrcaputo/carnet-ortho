import type { BilanSynthese, Eleve, VaultPayload } from '../../types/schema';
import { TYPE_BILAN_LABELS } from '../../services/bilanExports';
import { formatDateFrCa, getStudentDisplayName } from '../../services/sessionSelectors';

interface PrintableDeliverableProps {
  bilan: BilanSynthese;
  eleve: Eleve;
  vault: VaultPayload;
  discreetMode: boolean;
}

/**
 * Feuille imprimable (format Lettre 8.5×11) strictement partageable :
 * zéro champ Zone Bleue, zéro donnée normalisée brute, respect complet du Mode Discret.
 */
export function PrintableDeliverable({
  bilan,
  eleve,
  vault,
  discreetMode,
}: PrintableDeliverableProps) {
  const ecole = vault.ecoles.find((e) => e.id === eleve.ecoleId);
  const classe = vault.classesTitulaires.find((c) => c.id === eleve.classeActuelleId);
  const annee = vault.anneesScolaires[0]?.libelle ?? '2026-2027';
  const studentName = getStudentDisplayName(eleve, discreetMode);
  const isTeacherBridge = bilan.type === 'fiche_titulaire';

  return (
    <div className="printable-sheet rounded-md border border-slate-200 bg-white p-6 text-slate-900 shadow-xs">
      {/* En-tête institutionnel neutre */}
      <div className="flex items-start justify-between border-b-2 border-slate-800 pb-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {ecole?.nom ?? 'École primaire'} · Année {annee}
          </p>
          <h1 className="mt-0.5 text-lg font-bold text-slate-950">
            {TYPE_BILAN_LABELS[bilan.type]}
          </h1>
        </div>
        <div className="text-right font-mono text-xs text-slate-600">
          <div>Date : {formatDateFrCa(bilan.date)}</div>
          <div>Statut : {bilan.statut === 'finalise' ? 'Finalisé' : 'Brouillon'}</div>
        </div>
      </div>

      {/* Identification */}
      <div className="mt-3 grid grid-cols-2 gap-2 rounded bg-slate-50 p-3 text-xs sm:grid-cols-4">
        <div>
          <span className="block text-[10px] uppercase text-slate-500">Élève</span>
          <strong className="font-semibold text-slate-900">{studentName}</strong>
        </div>
        <div>
          <span className="block text-[10px] uppercase text-slate-500">Classe</span>
          <strong>{classe ? `${classe.nomGroupe} (${classe.niveau})` : '—'}</strong>
        </div>
        <div>
          <span className="block text-[10px] uppercase text-slate-500">Période</span>
          <span className="font-mono">
            {formatDateFrCa(bilan.periodeDebut)} – {formatDateFrCa(bilan.periodeFin)}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase text-slate-500">Dose réelle</span>
          <strong className="font-mono tabular-nums">
            {bilan.doseCalculeeSnapshot.seancesRecues}/{bilan.doseCalculeeSnapshot.seancesPlanifiees} séances
          </strong>
        </div>
      </div>

      {/* Corps adapté : Fiche 1 page Pont vers la classe vs Bilan / Avis complet */}
      <div className="mt-4 space-y-3 text-xs leading-relaxed">
        {isTeacherBridge ? (
          <>
            <div className="rounded border-l-4 border-emerald-600 bg-emerald-50/50 p-3">
              <h2 className="text-xs font-bold uppercase text-emerald-900">
                2 à 3 stratégies prioritaires à réinvestir en classe
              </h2>
              <p className="mt-1 whitespace-pre-line text-slate-800">
                {bilan.recommandationsClasse || 'À compléter.'}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded border border-slate-200 p-3">
                <h2 className="font-bold text-slate-900">Forces mobilisables en classe</h2>
                <p className="mt-1 whitespace-pre-line text-slate-700">{bilan.forces || '—'}</p>
              </div>
              <div className="rounded border border-slate-200 p-3">
                <h2 className="font-bold text-slate-900">Points de vigilance / cibles</h2>
                <p className="mt-1 whitespace-pre-line text-slate-700">{bilan.defis || '—'}</p>
              </div>
            </div>
          </>
        ) : (
          <>
            <section>
              <h2 className="border-b border-slate-200 pb-0.5 text-xs font-bold uppercase text-slate-800">
                Forces et capacités observées
              </h2>
              <p className="mt-1 whitespace-pre-line text-slate-800">{bilan.forces || '—'}</p>
            </section>

            <section>
              <h2 className="border-b border-slate-200 pb-0.5 text-xs font-bold uppercase text-slate-800">
                Défis et cibles prioritaires
              </h2>
              <p className="mt-1 whitespace-pre-line text-slate-800">{bilan.defis || '—'}</p>
            </section>

            <section>
              <h2 className="border-b border-slate-200 pb-0.5 text-xs font-bold uppercase text-slate-800">
                Contexte d’intervention et réponse observée
              </h2>
              <p className="mt-1 whitespace-pre-line text-slate-800">
                {bilan.progressionSynthese || '—'}
              </p>
            </section>

            {bilan.type === 'avis_aide_techno' && bilan.avisAideTechno && (
              <section className="rounded border border-slate-300 bg-slate-50 p-3">
                <h2 className="text-xs font-bold uppercase text-slate-900">
                  Avis orthopédagogique — Aides technologiques
                </h2>
                <div className="mt-2 space-y-1.5">
                  <p className="whitespace-pre-line">
                    <strong>Interventions préalables :</strong>{' '}
                    {bilan.avisAideTechno.historiqueInterventionsPrealables}
                  </p>
                  <p>
                    <strong>Flexibilités essayées :</strong>{' '}
                    {bilan.avisAideTechno.flexibilitesEssayees}
                  </p>
                  <p>
                    <strong>Fonctions d’aide recommandées :</strong>{' '}
                    {bilan.avisAideTechno.fonctionsAideRecommandees.join(', ') || '—'}
                  </p>
                  <p>
                    <strong>Logiciel(s) envisagé(s) :</strong>{' '}
                    {bilan.avisAideTechno.logicielsEnvisages.join(', ') || '—'}
                  </p>
                  <p>
                    <strong>Transfert en classe :</strong>{' '}
                    {bilan.avisAideTechno.planTransfertClasse}
                  </p>
                </div>
              </section>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <section>
                <h2 className="border-b border-slate-200 pb-0.5 text-xs font-bold uppercase text-slate-800">
                  Recommandations — Transfert en classe
                </h2>
                <p className="mt-1 whitespace-pre-line text-slate-800">
                  {bilan.recommandationsClasse || '—'}
                </p>
              </section>
              <section>
                <h2 className="border-b border-slate-200 pb-0.5 text-xs font-bold uppercase text-slate-800">
                  Pistes de soutien à la maison
                </h2>
                <p className="mt-1 whitespace-pre-line text-slate-800">
                  {bilan.recommandationsMaison || '—'}
                </p>
              </section>
            </div>
          </>
        )}

        {/* Adaptations & aides technologiques actives */}
        {(eleve.adaptationsPI.length > 0 || eleve.aidesTechno.length > 0) && (
          <section className="rounded border border-slate-200 p-2.5 text-[11px]">
            <strong className="uppercase text-slate-700">Mesures & aides technologiques : </strong>
            {[
              ...eleve.adaptationsPI.map((a) => `${a.libelle} (${a.categorie})`),
              ...eleve.aidesTechno.map((a) => `${a.logiciel} [${a.fonctionsAide.join(', ')}]`),
            ].join(' · ')}
          </section>
        )}
      </div>

      {/* Pied de page déontologique */}
      <footer className="mt-6 flex items-center justify-between border-t border-slate-300 pt-2 text-[10px] text-slate-500">
        <span>Document orthopédagogique partageable — Résultats interprétés (Carnet Ortho)</span>
        <span>Aucune donnée brute ni diagnostic réservé (Loi 21)</span>
      </footer>
    </div>
  );
}
