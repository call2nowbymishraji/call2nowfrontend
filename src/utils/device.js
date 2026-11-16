const DEVICE_KEY = 'c2n.device';
const LIKED_KEY = 'c2n.liked';

// A random id this browser invents for itself. It is what lets a visitor like without signing in
// and what the server hashes so one device cannot inflate a shop's count. It carries no name,
// no account and no fingerprint, and clearing browser storage simply starts a new one.
export function deviceId() {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = (globalThis.crypto?.randomUUID?.() || `${Date.now()}${Math.random().toString(36).slice(2)}`).replace(/-/g, '');
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

const readLiked = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(LIKED_KEY) || '[]'));
  } catch {
    return new Set();
  }
};

export const hasLiked = (slug) => readLiked().has(String(slug || ''));

// The server already refuses a second like from this device. Remembering it here is what keeps
// the heart filled on the next visit without waiting for a request to come back.
export function rememberLike(slug) {
  const liked = readLiked();
  liked.add(String(slug || ''));
  localStorage.setItem(LIKED_KEY, JSON.stringify([...liked]));
}
