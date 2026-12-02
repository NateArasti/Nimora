let database;
export async function openStorage() {
  database = await new Promise((resolve, reject) => {
    const request = indexedDB.open('nimora-workshop', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('collections', { keyPath: 'id' });
      request.result.createObjectStore('settings');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Storage is blocked'));
  });
  database.onversionchange = () => database.close();
}
function request(store, mode, action) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(store, mode);
    const operation = action(transaction.objectStore(store));
    let result;
    operation.onsuccess = () => { result = operation.result; };
    transaction.oncomplete = () => resolve(result);
    transaction.onabort = () => reject(transaction.error);
    transaction.onerror = () => reject(transaction.error);
  });
}
export const getCollections = () => request('collections', 'readonly', (store) => store.getAll());
export const putCollection = (collection) => request('collections', 'readwrite', (store) => store.put(collection));
export const removeCollection = (id) => request('collections', 'readwrite', (store) => store.delete(id));
export const getSetting = (key) => request('settings', 'readonly', (store) => store.get(key));
export const putSetting = (key, value) => request('settings', 'readwrite', (store) => store.put(value, key));
export function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
export const fileDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(file);
});
export async function portableImage(image) {
  if (!image || image.startsWith('data:')) return image;
  const response = await fetch(image);
  if (!response.ok) throw new Error('Image could not be loaded');
  return fileDataUrl(await response.blob());
}
