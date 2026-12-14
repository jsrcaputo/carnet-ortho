import { BookOpen } from 'lucide-react'
import { create } from 'zustand'

interface AppState {
  ready: boolean
}

const useAppStore = create<AppState>(() => ({
  ready: true,
}))

export default function App() {
  const ready = useAppStore((state) => state.ready)

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-slate-900">
      <div className="flex items-center gap-3">
        <BookOpen className="h-8 w-8 text-indigo-600" />
        <h1 className="text-3xl font-semibold tracking-tight">Carnet Ortho</h1>
      </div>
      {ready && (
        <p className="mt-3 text-sm text-slate-600">
          Environnement prêt (Vite, React, TypeScript, Tailwind CSS v4, Zustand, PWA).
        </p>
      )}
    </main>
  )
}
