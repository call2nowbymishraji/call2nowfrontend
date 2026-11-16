// The free backend container goes to sleep when nobody uses the site, and the request that
// wakes it up answers with a network error rather than data. Both public lists used to read any
// error as "no profiles", so a sleeping backend made the home page tell the first visitor of the
// morning that nobody had signed up. Retrying behind the loader waits out the wake-up; a failure
// is only reported once every attempt has been spent.
const PAUSES = [0, 1500, 3000, 5000, 8000];

// Resolves to { profiles, failed }, or null when the caller navigated away mid-wait, which is how
// a superseded country pick stops writing stale rows into the new page.
export default async function loadWithRetry(fetcher, isCancelled) {
  for (let i = 0; i < PAUSES.length; i++) {
    if (PAUSES[i]) await new Promise((resolve) => setTimeout(resolve, PAUSES[i]));
    if (isCancelled()) return null;
    try {
      const data = await fetcher();
      return { profiles: data.profiles || [], failed: false };
    } catch (e) {
      // Only a sleeping container or a dead connection is worth waiting out. The backend
      // refusing the request outright will refuse it again, so stop and say so.
      if (e?.response?.status >= 400 && e.response.status < 500) return { profiles: [], failed: true };
      // Fall through to the next attempt: the sleeping container usually refuses the first one.
    }
  }
  return { profiles: [], failed: true };
}
