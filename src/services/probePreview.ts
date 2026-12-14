import type { DefinitionMesure, MesureEleve, ObjectifMonitorage } from '../types/schema';
import { daysBetweenIso } from './sessionSelectors';

export function formatMeasureUnit(def: DefinitionMesure, denominator?: number): string {
  switch (def.unite) {
    case 'mcpm':
      return 'MCPM';
    case 'pct':
      return '%';
    case 'score_brut':
      return `/${denominator ?? def.denominateurDefaut ?? 20}`;
    case 'centile':
      return 'e centile';
    case 'ecart_type':
      return 'ÉT';
    case 'sec':
      return 'sec';
    case 'qualitatif':
      return '';
  }
}

export function formatMeasureValue(
  def: DefinitionMesure,
  valNum?: number,
  denominator?: number,
  valQual?: string,
): string {
  if (def.unite === 'qualitatif') return valQual?.trim() || '—';
  if (valNum === undefined || Number.isNaN(valNum)) return '—';
  const unit = formatMeasureUnit(def, denominator);
  if (def.unite === 'score_brut') return `${valNum}${unit}`;
  if (def.unite === 'pct') return `${valNum} %`;
  if (def.unite === 'centile') return `${valNum}${unit}`;
  return `${valNum} ${unit}`.trim();
}

export interface ProbeProgressionPreview {
  history: MesureEleve[];
  previous?: MesureEleve;
  delta: number | null;
  expectedTargetAtDate: number | null;
  gapToTargetLine: number | null;
  progressPct: number | null;
  status: 'au_dessus' | 'en_ligne' | 'sous_cible' | 'sans_objectif';
}

export function computeProbePreview(
  definition: DefinitionMesure | undefined,
  historyAll: MesureEleve[],
  objectif: ObjectifMonitorage | undefined,
  draftDate: string,
  draftScoreNum: number | undefined,
): ProbeProgressionPreview {
  const history = [...historyAll].sort((a, b) => a.date.localeCompare(b.date));
  const previous = history.at(-1);

  const delta =
    draftScoreNum !== undefined &&
    !Number.isNaN(draftScoreNum) &&
    previous?.valeurNum !== undefined
      ? Number((draftScoreNum - previous.valeurNum).toFixed(1))
      : null;

  if (!definition || !objectif || draftScoreNum === undefined || Number.isNaN(draftScoreNum)) {
    return {
      history,
      previous,
      delta,
      expectedTargetAtDate: null,
      gapToTargetLine: null,
      progressPct: null,
      status: 'sans_objectif',
    };
  }

  const totalSpanDays = Math.max(1, daysBetweenIso(objectif.dateDebut, objectif.dateCible));
  const elapsedDays = daysBetweenIso(objectif.dateDebut, draftDate);
  const ratio = Math.min(1.25, Math.max(0, elapsedDays / totalSpanDays));
  const expectedTargetAtDate = Number(
    (objectif.scoreDepart + (objectif.scoreCible - objectif.scoreDepart) * ratio).toFixed(1),
  );

  const rawGap = draftScoreNum - expectedTargetAtDate;
  const orientedGap = definition.sensPositif === 'bas' ? -rawGap : rawGap;
  const gapToTargetLine = Number(rawGap.toFixed(1));

  const targetDelta = objectif.scoreCible - objectif.scoreDepart;
  const progressPct =
    Math.abs(targetDelta) > 0.0001
      ? Math.round(((draftScoreNum - objectif.scoreDepart) / targetDelta) * 100)
      : null;

  const tolerance = Math.max(1, Math.abs(targetDelta) * 0.05);
  const status: ProbeProgressionPreview['status'] =
    orientedGap >= tolerance
      ? 'au_dessus'
      : orientedGap <= -tolerance
        ? 'sous_cible'
        : 'en_ligne';

  return {
    history,
    previous,
    delta,
    expectedTargetAtDate,
    gapToTargetLine,
    progressPct,
    status,
  };
}
