import api from './api.js';

// An empty or missing value means "no filter", and the API reads an absent param that way,
// so the query string only carries the filters a visitor actually picked.
const only = (obj) => Object.fromEntries(Object.entries(obj).filter(([, value]) => value !== '' && value !== null && value !== undefined));

// The two lists a visitor waits behind a loader for. A request that never answers would hold the
// veil up forever, so each attempt gives itself up and lets the retry loop take the next turn.
const LIST_TIMEOUT = 10000;

export default {
  search: (params) => api.get('/search', { params: only(params), timeout: LIST_TIMEOUT }).then((r) => r.data),
  suggested: (country) => api.get('/search/suggested', { params: only({ country }), timeout: LIST_TIMEOUT }).then((r) => r.data),
  slides: (country) => api.get('/promo/slides', { params: only({ country }) }).then((r) => r.data),
  settings: () => api.get('/promo/settings').then((r) => r.data),
  ads: (placement) => api.get('/promo/ads', { params: placement ? { placement } : {} }).then((r) => r.data),
};
