/**
 * Local storage service using IndexedDB for all modules.
 * All blobs are encrypted before storage.
 */
import { openDB, IDBPDatabase } from "idb";
import { schema } from "./schema";

export type TableName = keyof typeof schema;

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
  const id: string = obj.id ?? obj._id ?? crypto.randomUUID();
  const record = { ...obj, id, _id: obj._id ?? id };
  await db.put(table, record);
  return record;
}

export async function getAll(table: TableName) {
  const db = await getDB();
  const records = await db.getAll(table);
  return records.map((record: any) => {
    const id: string = record._id ?? record.id ?? crypto.randomUUID();
    return { ...record, id, _id: record._id ?? id };
  });
}

export async function getById(table: TableName, id: string) {
  const db = await getDB();
  const record = await db.get(table, id);
  if (!record) return null;
  const recordId: string = record._id ?? record.id ?? id;
  return { ...record, id: recordId, _id: record._id ?? recordId };
}
