export const coverLimit = 2 * 1024 * 1024;
export function coverError(file: Pick<File, "type" | "size">) {
  if (!["image/jpeg", "image/png"].includes(file.type))
    return "Choose a JPEG or PNG image.";
  if (file.size > coverLimit || file.size === 0)
    return "Choose a nonempty image up to 2 MB.";
  return "";
}

const database = "active-dhaka-covers";
async function coverStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(database, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("covers");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction("covers", mode);
      const request = run(transaction.objectStore("covers"));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
      transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}
export function readCover(key: string) {
  return coverStore<Blob | undefined>("readonly", (store) => store.get(key));
}
export function writeCover(key: string, file: File) {
  return coverStore("readwrite", (store) => store.put(file, key));
}
export function resetCovers() {
  return coverStore("readwrite", (store) => store.clear());
}
