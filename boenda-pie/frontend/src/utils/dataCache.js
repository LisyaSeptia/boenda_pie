// Utilitas cache data ringan di memori agar perpindahan antar halaman lebih cepat
const cache = new Map();

export const getCachedData = (key) => cache.get(key) || null;

export const setCachedData = (key, data) => {
  cache.set(key, data);
};

export const clearCache = (key) => {
  if (key) {
    cache.delete(key);
  } else {
    cache.clear();
  }
};
