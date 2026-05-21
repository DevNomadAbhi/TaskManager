import { PendingTaskMutation, Task } from '../features/tasks/domain/types';
import axiosClient from './axiosClient';

type ApiTask = {
  id: number;
  title: string;
  completed: boolean;
};

export const TASK_PAGE_LIMIT = 20;

const normalizeApiTask = (task: ApiTask): Task => ({
  id: task.id,
  title: task.title,
  completed: task.completed,
  createdAt: new Date(Date.now() - task.id * 86400000).toISOString(),
  isSynced: true,
});

export const fetchTasksApi = async (page: number) => {
  const response = await axiosClient.get<ApiTask[]>('/todos', {
    params: {
      _page: page,
      _limit: TASK_PAGE_LIMIT,
    },
  });

  return response.data.map(normalizeApiTask);
};

export const syncTaskMutationApi = async (mutation: PendingTaskMutation) => {
  if (mutation.type === 'create') {
    await axiosClient.post('/todos', mutation.task);
    return;
  }

  if (mutation.type === 'update') {
    await axiosClient.put(`/todos/${mutation.task.id}`, mutation.task);
    return;
  }

  await axiosClient.delete(`/todos/${mutation.task.id}`);
};
