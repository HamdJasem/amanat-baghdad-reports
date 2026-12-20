import type { ReportDocument } from '../types/report';

const DB_NAME = 'amanat-baghdad-reports-db';
const DB_VERSION = 1;
const STORE_NAME = 'reports';
const ACTIVE_KEY = 'active-report-v2';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveActiveReport(doc: ReportDocument): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(doc, ACTIVE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback silent ignore if IndexedDB is unavailable (e.g. strict private mode)
  }
}

export async function loadActiveReport(): Promise<ReportDocument | null> {
  try {
    const db = await openDb();
    return await new Promise<ReportDocument | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(ACTIVE_KEY);
      req.onsuccess = () => resolve((req.result as ReportDocument) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export function downloadProjectJson(doc: ReportDocument): void {
  const safeName = doc.name.replace(/[\\/:*?"<>|]/g, '-').trim() || 'amanat-report';
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function readProjectJson(file: File): Promise<ReportDocument> {
  const text = await file.text();
  const parsed = JSON.parse(text) as ReportDocument;
  if (!parsed || !Array.isArray(parsed.slides) || parsed.slides.length === 0) {
    throw new Error('ملف المشروع غير صالح');
  }
  return parsed;
}
