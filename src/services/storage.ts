import type { User } from '../types/api';

export const TOKEN_KEY = 'star_token';
export const USER_KEY = 'star_user';
export const REMEMBERED_TOKEN_KEY = 'star_saved_token';
export const REMEMBERED_USER_KEY = 'star_saved_user';

export interface SavedSession {
  token: string;
  user: User;
}

export const readToken = (): string | null => localStorage.getItem(TOKEN_KEY);

export const readUser = (): User | null => {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
};

export const writeSession = (token: string, user: User) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const readRememberedSession = (): SavedSession | null => {
  const token = localStorage.getItem(REMEMBERED_TOKEN_KEY);
  const rawUser = localStorage.getItem(REMEMBERED_USER_KEY);
  if (!token || !rawUser) {
    return null;
  }

  try {
    return {
      token,
      user: JSON.parse(rawUser) as User,
    };
  } catch {
    return null;
  }
};

export const writeRememberedSession = (token: string, user: User) => {
  localStorage.setItem(REMEMBERED_TOKEN_KEY, token);
  localStorage.setItem(REMEMBERED_USER_KEY, JSON.stringify(user));
};

export const clearRememberedSession = () => {
  localStorage.removeItem(REMEMBERED_TOKEN_KEY);
  localStorage.removeItem(REMEMBERED_USER_KEY);
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};
