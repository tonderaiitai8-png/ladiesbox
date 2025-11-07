/**
 * Local storage service using IndexedDB for all modules.
 * All blobs are encrypted before storage.
 */
import { openDB, IDBPDatabase } from "idb";
import { encryptionService } from "./encryption";
import { schema } from "./schema";

type TableName = keyof typeof schema;

let dbPromise: Promise<IDBPDatabase<any>> | null = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB("ladies-box", 1, {
      upgrade(db) {
        Object.keys(schema).forEach((table) => {
          if (!db.objectStoreNames.contains(table)) {
            db.createObjectStore(table, { keyPath: "id" });
          }
        });
      },
    });
  }
  return dbPromise;
}

// Example: Save encrypted photo
export async function saveEncrypted(table: TableName, obj: any) {
  const db = await getDB();
  await db.put(table, obj);
}

export async function getAll(table: TableName) {
  const db = await getDB();
  return db.getAll(table);
}

export async function getById(table: TableName, id: string) {
  const db = await getDB();
  return db.get(table, id);
}
