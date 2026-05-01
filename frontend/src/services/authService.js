import api, { unwrap } from './api';

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then(unwrap),
  login: (payload) => api.post('/auth/login', payload).then(unwrap),
  profile: () => api.get('/users/profile').then(unwrap),
};
