import { createAsyncThunk } from '@reduxjs/toolkit';
import { RootState } from '../../../store';
import { FetchTasksResult } from './types';
import {
  fetchTasksUseCase,
  getErrorMessage,
  hydrateTasksUseCase,
  syncPendingTasksUseCase,
} from '../usecases/tasksUseCases';

export const hydrateTasks = createAsyncThunk('tasks/hydrate', async () => {
  return hydrateTasksUseCase();
});

export const fetchTasks = createAsyncThunk<
  FetchTasksResult,
  { page?: number; replace?: boolean } | undefined,
  { state: RootState; rejectValue: string }
>('tasks/fetch', async (params, { getState, rejectWithValue }) => {
  const page = params?.page ?? getState().tasks.page + 1;
  const replace = params?.replace ?? false;

  try {
    return await fetchTasksUseCase({ page, replace });
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const syncPendingTasks = createAsyncThunk<
  void,
  void,
  { state: RootState; rejectValue: string }
>('tasks/syncPending', async (_, { getState, rejectWithValue }) => {
  const { pendingMutations } = getState().tasks;

  try {
    await syncPendingTasksUseCase(pendingMutations);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});
