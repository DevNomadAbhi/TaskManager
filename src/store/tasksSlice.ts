import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  PendingTaskMutation,
  Task,
  TaskStatus,
} from '../features/tasks/domain/types';
import { TASK_PAGE_LIMIT } from '../network/taskApi';
import { persistTasks } from '../storage/mmkvStorage';
import {
  fetchTasks,
  hydrateTasks,
  syncPendingTasks,
} from '../features/tasks/domain/tasksThunks';

export type { PendingTaskMutation, Task, TaskStatus };

type TasksState = {
  items: Task[];
  page: number;
  hasMore: boolean;
  loading: boolean;
  refreshing: boolean;
  syncing: boolean;
  error: string | null;
  isOffline: boolean;
  pendingMutations: PendingTaskMutation[];
};

const initialState: TasksState = {
  items: [],
  page: 0,
  hasMore: true,
  loading: false,
  refreshing: false,
  syncing: false,
  error: null,
  isOffline: false,
  pendingMutations: [],
};

const addPendingMutation = (
  state: TasksState,
  type: PendingTaskMutation['type'],
  task: Task,
) => {
  state.pendingMutations.push({
    id: `${type}-${task.id}-${Date.now()}`,
    type,
    task,
  });
};

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setOfflineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOffline = action.payload;
    },
    createTask: (state, action: PayloadAction<{ title: string }>) => {
      const task: Task = {
        id: Date.now(),
        title: action.payload.title.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
        isLocal: true,
        isSynced: false,
      };

      state.items.unshift(task);
      addPendingMutation(state, 'create', task);
      persistTasks(state.items);
    },
    updateTask: (
      state,
      action: PayloadAction<{ id: number; title: string; completed: boolean }>,
    ) => {
      const task = state.items.find(item => item.id === action.payload.id);

      if (!task) {
        return;
      }

      task.title = action.payload.title.trim();
      task.completed = action.payload.completed;
      task.updatedAt = new Date().toISOString();
      task.isSynced = false;
      addPendingMutation(state, 'update', task);
      persistTasks(state.items);
    },
    deleteTask: (state, action: PayloadAction<number>) => {
      const task = state.items.find(item => item.id === action.payload);

      if (!task) {
        return;
      }

      state.items = state.items.filter(item => item.id !== action.payload);
      addPendingMutation(state, 'delete', task);
      persistTasks(state.items);
    },
    clearTaskError: state => {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateTasks.fulfilled, (state, action) => {
        if (action.payload.length > 0) {
          state.items = action.payload;
        }
      })
      .addCase(fetchTasks.pending, (state, action) => {
        state.error = null;

        if (action.meta.arg?.replace) {
          state.refreshing = true;
        } else {
          state.loading = true;
        }
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        const { tasks, page, replace, fromCache } = action.payload;

        state.loading = false;
        state.refreshing = false;
        state.page = page;
        state.hasMore = !fromCache && tasks.length === TASK_PAGE_LIMIT;
        state.isOffline = fromCache;

        const localTasks = replace
          ? state.items.filter(task => !task.isSynced)
          : [];
        const merged = replace
          ? [...localTasks, ...tasks]
          : [...state.items, ...tasks];
        const byId = new Map<number, Task>();

        merged.forEach(task => byId.set(task.id, task));
        state.items = Array.from(byId.values());
        persistTasks(state.items);
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.refreshing = false;
        state.error = action.payload ?? 'Unable to load tasks';
      })
      .addCase(syncPendingTasks.pending, state => {
        state.syncing = true;
      })
      .addCase(syncPendingTasks.fulfilled, state => {
        state.syncing = false;
        state.pendingMutations = [];
        state.items = state.items.map(task => ({
          ...task,
          isLocal: false,
          isSynced: true,
        }));
        persistTasks(state.items);
      })
      .addCase(syncPendingTasks.rejected, (state, action) => {
        state.syncing = false;
        state.error = action.payload ?? 'Sync failed';
      });
  },
});

export const {
  clearTaskError,
  createTask,
  deleteTask,
  setOfflineStatus,
  updateTask,
} = tasksSlice.actions;
export default tasksSlice.reducer;
