export interface WritableFileStreamLike {
  write: (data: string | Blob) => Promise<void>;
  close: () => Promise<void>;
}

export interface FileHandleLike {
  readonly name: string;
  getFile: () => Promise<File>;
  createWritable: () => Promise<WritableFileStreamLike>;
}

interface PickerWindow extends Window {
  showOpenFilePicker?: (options?: {
    multiple?: boolean;
    types?: Array<{ description?: string; accept: Record<string, string[]> }>;
  }) => Promise<FileHandleLike[]>;
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    types?: Array<{ description?: string; accept: Record<string, string[]> }>;
  }) => Promise<FileHandleLike>;
}

export interface OpenVaultFileResult {
  content: string;
  fileName: string;
  handle: FileHandleLike | null;
}

export interface SaveVaultFileResult {
  fileName: string;
  handle: FileHandleLike | null;
  usedFallbackDownload: boolean;
}

const ORTHOLOCK_PICKER_TYPES = [
  {
    description: 'Carnet chiffré Carnet Ortho (.ortholock)',
    accept: { 'application/json': ['.ortholock'] },
  },
];

export function supportsFileSystemAccess(): boolean {
  const win = window as PickerWindow;
  return typeof win.showOpenFilePicker === 'function' && typeof win.showSaveFilePicker === 'function';
}

function openFileViaInputFallback(): Promise<OpenVaultFileResult> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.ortholock,application/json';
    input.style.display = 'none';

    let settled = false;
    const cleanup = () => {
      input.remove();
    };

    input.addEventListener('change', async () => {
      settled = true;
      const file = input.files?.[0];
      cleanup();
      if (!file) {
        reject(new Error('Ouverture annulée.'));
        return;
      }
      try {
        const content = await file.text();
        resolve({ content, fileName: file.name, handle: null });
      } catch {
        reject(new Error('Impossible de lire le fichier sélectionné.'));
      }
    });

    input.addEventListener('cancel', () => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(new Error('Ouverture annulée.'));
      }
    });

    document.body.appendChild(input);
    input.click();
  });
}

export async function openOrtholockFile(): Promise<OpenVaultFileResult> {
  const win = window as PickerWindow;
  if (typeof win.showOpenFilePicker === 'function') {
    try {
      const handles = await win.showOpenFilePicker({
        multiple: false,
        types: ORTHOLOCK_PICKER_TYPES,
      });
      const handle = handles[0];
      if (!handle) {
        throw new Error('Aucun fichier sélectionné.');
      }
      const file = await handle.getFile();
      const content = await file.text();
      return { content, fileName: handle.name, handle };
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new Error('Ouverture annulée.');
      }
      return openFileViaInputFallback();
    }
  }
  return openFileViaInputFallback();
}

function triggerDownloadFallback(content: string, fileName: string): SaveVaultFileResult {
  const safeName = fileName.endsWith('.ortholock') ? fileName : `${fileName}.ortholock`;
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { fileName: safeName, handle: null, usedFallbackDownload: true };
}

export async function saveOrtholockFile(
  content: string,
  suggestedName: string = 'carnet-ortho.ortholock',
  existingHandle?: FileHandleLike | null,
): Promise<SaveVaultFileResult> {
  if (existingHandle) {
    try {
      const writable = await existingHandle.createWritable();
      await writable.write(content);
      await writable.close();
      return {
        fileName: existingHandle.name,
        handle: existingHandle,
        usedFallbackDownload: false,
      };
    } catch {
      // Si l'autorisation sur le handle a expiré, on retombe sur la boîte de sauvegarde.
    }
  }

  const win = window as PickerWindow;
  if (typeof win.showSaveFilePicker === 'function') {
    try {
      const safeName = suggestedName.endsWith('.ortholock')
        ? suggestedName
        : `${suggestedName}.ortholock`;
      const handle = await win.showSaveFilePicker({
        suggestedName: safeName,
        types: ORTHOLOCK_PICKER_TYPES,
      });
      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();
      return { fileName: handle.name, handle, usedFallbackDownload: false };
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new Error('Sauvegarde annulée.');
      }
      return triggerDownloadFallback(content, suggestedName);
    }
  }

  return triggerDownloadFallback(content, suggestedName);
}
