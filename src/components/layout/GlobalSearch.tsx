import { useEffect, useMemo, useRef, useState } from 'react';
import { GraduationCap, Search, User, X } from 'lucide-react';
import { useNavContextStore } from '../../store/useNavContextStore';
import { useVaultStore } from '../../store/useVaultStore';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function GlobalSearch() {
  const vault = useVaultStore((s) => s.vault);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const setActiveView = useVaultStore((s) => s.setActiveView);
  const setSelectedEleveId = useVaultStore((s) => s.setSelectedEleveId);
  const setDirectoryClasseFilterId = useNavContextStore((s) => s.setDirectoryClasseFilterId);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const { studentResults, classResults } = useMemo(() => {
    if (!vault || !query.trim()) return { studentResults: [], classResults: [] };
    const q = normalizeText(query.trim());
    const classById = new Map(vault.classesTitulaires.map((c) => [c.id, c]));

    const studentResults = vault.eleves
      .filter((el) => selectedEcoleId === 'toutes' || el.ecoleId === selectedEcoleId)
      .filter((el) => {
        const cls = classById.get(el.classeActuelleId);
        const haystack = normalizeText(
          `${el.prenom} ${el.nom} ${el.codeDiscret} ${cls?.nomGroupe ?? ''} ${cls?.nomTitulaire ?? ''}`,
        );
        return haystack.includes(q);
      })
      .slice(0, 6)
      .map((el) => ({ eleve: el, classe: classById.get(el.classeActuelleId) }));

    const classResults = vault.classesTitulaires
      .filter((cls) => selectedEcoleId === 'toutes' || cls.ecoleId === selectedEcoleId)
      .filter((cls) =>
        normalizeText(`${cls.nomGroupe} ${cls.niveau} ${cls.nomTitulaire}`).includes(q),
      )
      .slice(0, 4);

    return { studentResults, classResults };
  }, [vault, query, selectedEcoleId]);

  const handleSelectStudent = (eleveId: string) => {
    setDirectoryClasseFilterId('toutes');
    setSelectedEleveId(eleveId);
    setActiveView('eleves');
    setQuery('');
    setOpen(false);
  };

  const handleSelectClass = (classeId: string) => {
    setSelectedEleveId(null);
    setDirectoryClasseFilterId(classeId);
    setActiveView('eleves');
    setQuery('');
    setOpen(false);
  };

  const hasResults = studentResults.length > 0 || classResults.length > 0;

  return (
    <div className="relative min-w-0 flex-1 max-w-xs">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        placeholder="Élève, code ÉL-001, classe… (Ctrl+K)"
        aria-label="Recherche globale par nom, code discret ou classe"
        className="h-8 w-full rounded-md border border-slate-200 bg-slate-50 pr-7 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-900"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery('')}
          aria-label="Effacer la recherche"
          className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      {open && query.trim().length > 0 && (
        <div className="absolute top-9 left-0 z-40 w-full min-w-[270px] rounded-md border border-slate-200 bg-white py-1 shadow-md dark:border-slate-700 dark:bg-slate-900">
          {!hasResults ? (
            <p className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
              Aucun élève ou classe trouvé.
            </p>
          ) : (
            <>
              {classResults.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    Classes titulaires
                  </div>
                  {classResults.map((cls) => (
                    <button
                      key={cls.id}
                      type="button"
                      onMouseDown={() => handleSelectClass(cls.id)}
                      className="flex w-full items-center justify-between px-3 py-1.5 text-left text-xs hover:bg-indigo-50 dark:hover:bg-indigo-950/60"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <GraduationCap className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                        <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                          Gr. {cls.nomGroupe} ({cls.niveau})
                        </span>
                      </span>
                      <span className="ml-2 shrink-0 truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {cls.nomTitulaire}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {studentResults.length > 0 && (
                <div className={classResults.length > 0 ? 'mt-1 border-t border-slate-100 pt-1 dark:border-slate-800' : ''}>
                  <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    Élèves
                  </div>
                  {studentResults.map(({ eleve, classe }) => (
                    <button
                      key={eleve.id}
                      type="button"
                      onMouseDown={() => handleSelectStudent(eleve.id)}
                      className="flex w-full items-center justify-between px-3 py-1.5 text-left text-xs hover:bg-indigo-50 dark:hover:bg-indigo-950/60"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                          {discreetMode ? eleve.codeDiscret : `${eleve.prenom} ${eleve.nom}`}
                        </span>
                      </span>
                      <span className="ml-2 shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {discreetMode ? classe?.nomGroupe ?? '—' : `${eleve.codeDiscret} · ${classe?.nomGroupe ?? '—'}`}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
