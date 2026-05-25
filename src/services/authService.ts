import type { LoginResponse } from '../types/api';
import { httpClient } from './httpClient';

export const authService = {
  login(email: string, password: string) {
    return httpClient.post<LoginResponse>('/auth/login', { email, password });
  },
};
