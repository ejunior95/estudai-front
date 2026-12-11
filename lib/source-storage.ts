import type { QuizSource } from "@/lib/api";

/**
 * A origem de cada simulado (os arquivos ou o assunto, com as opções), pelo id
 * do simulado, para "Gerar outro simulado". O back não guarda nada, então o
 * front reenvia a origem.
 *
 * Fica no IndexedDB, que guarda os `File` e sobrevive a recarregar a página e
 * ao descarte da aba no celular (o sessionStorage não comporta 10 MB), e numa
 * cópia em memória. Sem IndexedDB (indisponível, bloqueado ou sem espaço),
 * vale só a cópia em memória, até recarregar.
 *
 * Guarda no máximo `MAX_SOURCES`, por até `MAX_AGE_MS`. Não toca no
 * `indexedDB` ao importar: o módulo também carrega no servidor.
 */
const DB_NAME = "estudai";
const DB_VERSION = 1;
const STORE = "origens";
const MAX_SOURCES = 3;
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

interface StoredSource {
  quizId: string;
  savedAt: number;
  source: QuizSource;
}

const memory = new Map<string, StoredSource>();
let database: Promise<IDBDatabase> | null = null;

/** Guarda a origem do simulado e apaga as velhas. Não espera o IndexedDB. */
export function saveQuizSource(quizId: string, source: QuizSource): void {
  const entry: StoredSource = { quizId, savedAt: Date.now(), source };
  memory.set(quizId, entry);
  for (const old of staleEntries([...memory.values()], entry.savedAt)) memory.delete(old.quizId);
  put(entry).catch(() => {
    // Fica só a cópia em memória.
  });
}

/** A origem do simulado, ou `null` se ela não existe mais. */
export async function loadQuizSource(quizId: string): Promise<QuizSource | null> {
  const now = Date.now();
  const cached = memory.get(quizId);
  if (cached) return isFresh(cached, now) ? cached.source : null;
  try {
    const entry = await get(quizId);
    if (!entry || !isFresh(entry, now)) return null;
    memory.set(quizId, entry);
    return entry.source;
  } catch {
    return null;
  }
}

export function deleteQuizSource(quizId: string): void {
  memory.delete(quizId);
  remove(quizId).catch(() => {
    // A limpeza do próximo `saveQuizSource` apaga.
  });
}

function isFresh(entry: StoredSource, now: number): boolean {
  return now - entry.savedAt <= MAX_AGE_MS;
}

/** As que passam da idade ou ficam além das `MAX_SOURCES` mais recentes. */
function staleEntries(entries: StoredSource[], now: number): StoredSource[] {
  return [...entries]
    .sort((a, b) => b.savedAt - a.savedAt)
    .filter((entry, index) => index >= MAX_SOURCES || !isFresh(entry, now));
}

function openDatabase(): Promise<IDBDatabase> {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB indisponível."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: "quizId" });
    };
    request.onsuccess = () => {
      const db = request.result;
      // Outra aba com uma versão nova do banco: libera para ela.
      db.onversionchange = () => {
        db.close();
        database = null;
      };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("IndexedDB bloqueado por outra aba."));
  });
  return database;
}

/** Roda `work` numa transação e resolve com o valor dele quando ela termina. */
async function transaction<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => () => T,
): Promise<T> {
  const db = await openDatabase();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const result = work(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(result());
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function put(entry: StoredSource): Promise<void> {
  return transaction("readwrite", (store) => {
    store.put(entry);
    // Na mesma transação, a limpeza já vê a origem nova.
    const all = store.getAll();
    all.onsuccess = () => {
      for (const old of staleEntries(all.result as StoredSource[], entry.savedAt)) {
        store.delete(old.quizId);
      }
    };
    return () => undefined;
  });
}

function get(quizId: string): Promise<StoredSource | undefined> {
  return transaction("readonly", (store) => {
    const request = store.get(quizId);
    return () => request.result as StoredSource | undefined;
  });
}

function remove(quizId: string): Promise<void> {
  return transaction("readwrite", (store) => {
    store.delete(quizId);
    return () => undefined;
  });
}
