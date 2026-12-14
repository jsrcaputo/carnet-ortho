import {
  CalendarCheck,
  FileText,
  Layers,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { ModeOrganisation, NavViewId } from '../../types/schema';

export interface NavItemConfig {
  id: NavViewId;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

/** Navigation V1 strictement limitée à 5 vues (Mode À chaud est un tiroir hors menu) */
export function getNavItems(modeOrganisation: ModeOrganisation): NavItemConfig[] {
  const wavesLabel =
    modeOrganisation === 'continu_retrait' ? 'Suivis & Groupes' : 'Vagues & Groupes';
  const wavesShort = modeOrganisation === 'continu_retrait' ? 'Suivis' : 'Vagues';

  return [
    { id: 'aujourdhui', label: "Aujourd'hui", shortLabel: "Aujourd'hui", icon: CalendarCheck },
    { id: 'vagues', label: wavesLabel, shortLabel: wavesShort, icon: Layers },
    { id: 'eleves', label: 'Élèves', shortLabel: 'Élèves', icon: Users },
    { id: 'bilans', label: 'Bilans & Suivi', shortLabel: 'Bilans', icon: FileText },
    { id: 'parametres', label: 'Paramètres & Coffre', shortLabel: 'Coffre', icon: Settings },
  ];
}
