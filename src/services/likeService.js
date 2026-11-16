import api from './api.js';

export default {
  // No sign in: the like belongs to the device, and the id is hashed on the server before it is
  // stored. The response always carries the current total so the button can show the truth.
  like: (slug, deviceId) => api.post('/likes', { slug, deviceId }).then((r) => r.data),
};
