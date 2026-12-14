import type { Eleve } from '../types/schema';

export interface AntiTiersMatch {
  matchedTerm: string;
  otherEleveId: string;
  otherCodeDiscret: string;
}

function normalizeForSearch(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function escapeRegExp(literal: string): string {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWholeWord(normalizedText: string, normalizedTerm: string): boolean {
  if (normalizedTerm.length < 3) return false;
  const regex = new RegExp(`(^|[^a-z0-9])${escapeRegExp(normalizedTerm)}([^a-z0-9]|$)`, 'i');
  return regex.test(normalizedText);
}

/**
 * Contrôle anti-tiers en temps réel (LAI art. 62) :
 * détecte si le prénom, le nom ou le nom complet d'un autre élève du coffre
 * apparaît dans une micro-note individuelle, une note de portrait ou un champ partageable.
 */
export function detectThirdPartyNames(
  text: string,
  targetEleveId: string,
  eleves: Eleve[],
): AntiTiersMatch[] {
  if (!text || text.trim().length < 3) return [];

  const normalizedText = normalizeForSearch(text);
  const target = eleves.find((e) => e.id === targetEleveId);
  const targetPrenom = target ? normalizeForSearch(target.prenom.trim()) : '';
  const targetNom = target ? normalizeForSearch(target.nom.trim()) : '';

  const matches: AntiTiersMatch[] = [];
  const seenKey = new Set<string>();

  for (const other of eleves) {
    if (other.id === targetEleveId) continue;

    const prenom = normalizeForSearch(other.prenom.trim());
    const nom = normalizeForSearch(other.nom.trim());
    const fullName = `${prenom} ${nom}`.trim();
    const reversedName = `${nom} ${prenom}`.trim();

    let foundTerm: string | null = null;
    if (fullName.length >= 4 && containsWholeWord(normalizedText, fullName)) {
      foundTerm = `${other.prenom} ${other.nom}`;
    } else if (reversedName.length >= 4 && containsWholeWord(normalizedText, reversedName)) {
      foundTerm = `${other.nom} ${other.prenom}`;
    } else if (prenom.length >= 3 && prenom !== targetPrenom && containsWholeWord(normalizedText, prenom)) {
      foundTerm = other.prenom;
    } else if (nom.length >= 3 && nom !== targetNom && containsWholeWord(normalizedText, nom)) {
      foundTerm = other.nom;
    }

    if (foundTerm) {
      const key = `${other.id}:${normalizeForSearch(foundTerm)}`;
      if (!seenKey.has(key)) {
        seenKey.add(key);
        matches.push({
          matchedTerm: foundTerm,
          otherEleveId: other.id,
          otherCodeDiscret: other.codeDiscret,
        });
      }
    }
  }

  return matches;
}
