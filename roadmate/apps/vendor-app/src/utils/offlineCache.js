const cacheStore = new Map();

export const setOfflineCache = (key, data) => {
  cacheStore.set(key, { data, timestamp: Date.now() });
};

export const getOfflineCache = (key) => {
  const item = cacheStore.get(key);
  if (!item) return null;
  return item.data;
};

export const clearOfflineCache = (key) => {
  if (key) cacheStore.delete(key);else
  cacheStore.clear();
};