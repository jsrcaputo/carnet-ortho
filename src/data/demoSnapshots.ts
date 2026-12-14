import type { InstantaneHabiletes, NiveauHabileteOrtho } from '../types/schema';
import { shiftIsoDate } from './demoStudents';

interface SnapshotPairSeed {
  eleveId: string;
  t1: Record<string, NiveauHabileteOrtho>;
  t2: Record<string, NiveauHabileteOrtho>;
  noteT2: string;
}

/**
 * 2 instantanés datés par élève suivi (T1 à -63 jours / 9 semaines et T2 à -3 jours)
 * pour visualiser immédiatement : gains (+1/+2), habiletés stagnantes > 8 semaines (> 56 j) et régressions.
 */
const SNAPSHOT_SEEDS: SnapshotPairSeed[] = [
  {
    eleveId: 'el-01',
    t1: { 'lec-02': 'pratique_guidee', 'lec-03': 'modelage', 'lec-04': 'modelage', 'lec-05': 'pratique_guidee', 'ecr-02': 'modelage' },
    t2: { 'lec-02': 'autonome_ortho', 'lec-03': 'pratique_guidee', 'lec-04': 'modelage', 'lec-05': 'autonome_ortho', 'ecr-02': 'pratique_guidee' },
    noteT2: 'Gain net en correspondances simples ; décodage de pseudomots stagnant > 8 sem. à cibler.',
  },
  {
    eleveId: 'el-02',
    t1: { 'lec-03': 'pratique_guidee', 'lec-06': 'modelage', 'lec-07': 'pratique_guidee', 'lec-08': 'modelage', 'aut-04': 'pratique_guidee' },
    t2: { 'lec-03': 'transfere_classe', 'lec-06': 'pratique_guidee', 'lec-07': 'autonome_ortho', 'lec-08': 'pratique_guidee', 'aut-04': 'transfere_classe' },
    noteT2: 'Excellent transfert en classe sur les graphèmes complexes et l’usage de la règle de lecture.',
  },
  {
    eleveId: 'el-03',
    t1: { 'lec-02': 'pratique_guidee', 'lec-03': 'modelage', 'lec-07': 'modelage', 'ora-01': 'pratique_guidee', 'ora-07': 'modelage' },
    t2: { 'lec-02': 'autonome_ortho', 'lec-03': 'modelage', 'lec-07': 'pratique_guidee', 'ora-01': 'pratique_guidee', 'ora-07': 'pratique_guidee' },
    noteT2: 'Graphèmes complexes stables en modelage (> 8 sem.) ; poursuivre l’enseignement explicite.',
  },
  {
    eleveId: 'el-04',
    t1: { 'lec-06': 'modelage', 'lec-07': 'pratique_guidee', 'ecr-06': 'modelage', 'tec-02': 'modelage', 'tec-04': 'modelage', 'tec-05': 'non_evalue' },
    t2: { 'lec-06': 'autonome_ortho', 'lec-07': 'autonome_ortho', 'ecr-06': 'modelage', 'tec-02': 'pratique_guidee', 'tec-04': 'pratique_guidee', 'tec-05': 'modelage' },
    noteT2: 'Progrès marqués en lecture et appropriation WordQ ; accord dans le GN stagnant > 8 sem.',
  },
  {
    eleveId: 'el-05',
    t1: { 'ecr-06': 'pratique_guidee', 'ecr-07': 'modelage', 'ecr-11': 'modelage', 'aut-02': 'pratique_guidee', 'aut-05': 'modelage' },
    t2: { 'ecr-06': 'autonome_ortho', 'ecr-07': 'pratique_guidee', 'ecr-11': 'pratique_guidee', 'aut-02': 'autonome_ortho', 'aut-05': 'modelage' },
    noteT2: 'Autocorrection en progrès avec le code de couleur ; vérification autonome encore à soutenir.',
  },
  {
    eleveId: 'el-07',
    t1: { 'lec-02': 'pratique_guidee', 'lec-03': 'modelage', 'lec-04': 'modelage', 'aut-03': 'pratique_guidee', 'aut-06': 'pratique_guidee' },
    t2: { 'lec-02': 'pratique_guidee', 'lec-03': 'modelage', 'lec-04': 'modelage', 'aut-03': 'modelage', 'aut-06': 'pratique_guidee' },
    noteT2: 'Légère régression sur le maintien attentionnel en fin de matinée ; ajuster l’horaire et la durée.',
  },
  {
    eleveId: 'el-08',
    t1: { 'ecr-06': 'pratique_guidee', 'ecr-07': 'modelage', 'ecr-08': 'modelage', 'ecr-11': 'pratique_guidee', 'mat-06': 'pratique_guidee' },
    t2: { 'ecr-06': 'transfere_classe', 'ecr-07': 'autonome_ortho', 'ecr-08': 'pratique_guidee', 'ecr-11': 'autonome_ortho', 'mat-06': 'autonome_ortho' },
    noteT2: 'Transfert confirmé par la titulaire de 402 sur l’accord dans le GN.',
  },
  {
    eleveId: 'el-09',
    t1: { 'mat-02': 'modelage', 'mat-04': 'modelage', 'mat-05': 'pratique_guidee', 'mat-09': 'modelage', 'aut-01': 'pratique_guidee' },
    t2: { 'mat-02': 'pratique_guidee', 'mat-04': 'pratique_guidee', 'mat-05': 'autonome_ortho', 'mat-09': 'modelage', 'aut-01': 'autonome_ortho' },
    noteT2: 'Représentation de problèmes encore en modelage (> 8 sem.) ; schémas en barres à poursuivre.',
  },
  {
    eleveId: 'el-10',
    t1: { 'ecr-07': 'pratique_guidee', 'ecr-11': 'pratique_guidee', 'tec-02': 'autonome_ortho', 'tec-04': 'autonome_ortho', 'tec-06': 'modelage', 'tec-09': 'pratique_guidee' },
    t2: { 'ecr-07': 'autonome_ortho', 'ecr-11': 'autonome_ortho', 'tec-02': 'transfere_classe', 'tec-04': 'transfere_classe', 'tec-06': 'pratique_guidee', 'tec-09': 'autonome_ortho' },
    noteT2: 'Lexibar transféré en classe ; appropriation progressive d’Antidote en pratique guidée.',
  },
  {
    eleveId: 'el-11',
    t1: { 'mat-02': 'pratique_guidee', 'mat-06': 'modelage', 'mat-07': 'pratique_guidee', 'mat-08': 'modelage', 'mat-09': 'pratique_guidee' },
    t2: { 'mat-02': 'transfere_classe', 'mat-06': 'pratique_guidee', 'mat-07': 'autonome_ortho', 'mat-08': 'pratique_guidee', 'mat-09': 'autonome_ortho' },
    noteT2: 'Belle évolution sur les faits multiplicatifs et le choix d’opération.',
  },
];

export function buildDemoSnapshots(): InstantaneHabiletes[] {
  const dateT1 = shiftIsoDate(-63);
  const dateT2 = shiftIsoDate(-3);
  const snapshots: InstantaneHabiletes[] = [];

  for (const seed of SNAPSHOT_SEEDS) {
    snapshots.push(
      {
        id: `snap-${seed.eleveId}-t1`,
        eleveId: seed.eleveId,
        date: dateT1,
        libelle: 'État des lieux initial (automne)',
        evaluations: seed.t1,
      },
      {
        id: `snap-${seed.eleveId}-t2`,
        eleveId: seed.eleveId,
        date: dateT2,
        libelle: 'État des lieux mi-bloc',
        evaluations: seed.t2,
        noteTravailConfidentielle: seed.noteT2,
      },
    );
  }

  return snapshots;
}
