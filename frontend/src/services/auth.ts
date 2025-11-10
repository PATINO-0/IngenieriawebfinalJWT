import { request } from './http';

export const login = (email: string, password: string) =>
  request('/auth/login', { method: 'POST', body: { email, password } });

export const register = (payload: {
  email: string;
  password: string;
  role: 'admin'|'seller'|'customer';
  name?: string;
  lastName?: string;
  phone?: string;
}) => request('/auth/register', { method: 'POST', body: payload });
