// src/components/lob/pinLookup.js — PIN -> State / City (shared by every form)
/**
 * PIN -> State / City. Asks our server first (it calls the PIN site with a timeout and a backup source,
 * so phones never depend on the third-party site); if our server can't be reached, tries the site directly.
 * Returns a Response-like object whose json() is in the api.postalpincode.in format.
 */
export const pinLookupResponse = async (pin) => {
  const API = import.meta.env.VITE_BACKEND_URL;
  try {
    const r = await fetch(`${API}/api/pincode/${pin}`);
    if (r.ok || r.status === 400) return r;
  } catch { /* our server unreachable — try the site directly */ }
  return fetch(`https://api.postalpincode.in/pincode/${pin}`);
};
