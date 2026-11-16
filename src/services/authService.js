import api from './api.js';

export default {
  login: (email, password) => api.post('/auth/login', { email, password }).then((r) => r.data),
  signupPhone: (payload) => api.post('/auth/signup/phone', payload).then((r) => r.data),
  loginPhone: (payload) => api.post('/auth/login/phone', payload).then((r) => r.data),
  google: (payload) => api.post('/auth/google', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};
