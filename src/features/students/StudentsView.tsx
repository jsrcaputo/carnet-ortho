import { useState } from 'react';
import type { Eleve } from '../../types/schema';
import { useVaultStore } from '../../store/useVaultStore';
import { StudentDetailView } from './StudentDetailView';
import { StudentFormModal } from './StudentFormModal';
import { StudentsDirectory } from './StudentsDirectory';

export function StudentsView() {
  const vault = useVaultStore((s) => s.vault);
  const selectedEleveId = useVaultStore((s) => s.selectedEleveId);
  const setSelectedEleveId = useVaultStore((s) => s.setSelectedEleveId);

  const [formOpen, setFormOpen] = useState(false);
  const [editingEleve, setEditingEleve] = useState<Eleve | null>(null);

  if (!vault) return null;

  const selectedEleve = selectedEleveId
    ? vault.eleves.find((e) => e.id === selectedEleveId)
    : undefined;

  return (
    <>
      {selectedEleve ? (
        <StudentDetailView
          eleve={selectedEleve}
          onBack={() => setSelectedEleveId(null)}
          onEdit={(el) => {
            setEditingEleve(el);
            setFormOpen(true);
          }}
        />
      ) : (
        <StudentsDirectory
          onSelectEleve={(id) => setSelectedEleveId(id)}
          onCreateEleve={() => {
            setEditingEleve(null);
            setFormOpen(true);
          }}
        />
      )}

      <StudentFormModal
        open={formOpen}
        editing={editingEleve}
        onClose={() => {
          setFormOpen(false);
          setEditingEleve(null);
        }}
        onSaved={(id) => setSelectedEleveId(id)}
      />
    </>
  );
}
