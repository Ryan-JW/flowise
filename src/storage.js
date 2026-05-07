// Simple localStorage wrapper for PWA
// Replaces Claude's window.storage API
const STORAGE_KEY = 'flowise-data';

export const storage = {
  async get(key) {
    try {
      const raw = localStorage.getItem(key || STORAGE_KEY);
      if (raw) return { value: raw };
      return null;
    } catch {
      return null;
    }
  },
  async set(key, value) {
    try {
      localStorage.setItem(key || STORAGE_KEY, value);
      return { key, value };
    } catch {
      return null;
    }
  },
  async delete(key) {
    try {
      localStorage.removeItem(key || STORAGE_KEY);
      return { key, deleted: true };
    } catch {
      return null;
    }
  }
};
