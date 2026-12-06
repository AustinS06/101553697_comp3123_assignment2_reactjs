import api from './axios';

export const signup = (data) => api.post('/api/v1/user/signup', data);
export const login = (data) => api.post('/api/v1/user/login', data);
