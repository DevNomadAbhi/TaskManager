import { createMMKV } from 'react-native-mmkv';
import { Storage } from 'redux-persist';
import { Task } from '../features/tasks/domain/types';

export const storage = createMMKV();

const TOKEN_KEY = 'auth_token';
const TASKS_STORAGE_KEY = 'tasks_cache';

export const saveToken = (token: string) => storage.set(TOKEN_KEY, token);
export const getToken = () => storage.getString(TOKEN_KEY);

export const readStoredTasks = (): Task[] => {
  const cached = storage.getString(TASKS_STORAGE_KEY);

  if (!cached) {
    return [];
  }

  try {
    return JSON.parse(cached);
  } catch {
    return [];
  }
};

export const persistTasks = (tasks: Task[]) => {
  storage.set(TASKS_STORAGE_KEY, JSON.stringify(tasks));
};

export const reduxStorage: Storage = {
  setItem: (key, value) => {
    storage.set(key, value);
    return Promise.resolve(true);
  },
  getItem: key => {
    const value = storage.getString(key);
    return Promise.resolve(value);
  },
  removeItem: key => {
    storage.remove(key);
    return Promise.resolve();
  },
};


export const clearStorage = () => {
  storage.remove(TOKEN_KEY);
};

export const clearAllStorage = () => {
  try {
    storage.clearAll();
  } catch (e) {
    console.error('Failed to clear MMKV:', e);
  }
};
