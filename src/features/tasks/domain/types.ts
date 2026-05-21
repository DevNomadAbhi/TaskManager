export type TaskStatus = 'pending' | 'completed';

export type Task = {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt?: string;
  isLocal?: boolean;
  isSynced?: boolean;
};

export type PendingTaskMutation = {
  id: string;
  type: 'create' | 'update' | 'delete';
  task: Task;
};

export type FetchTasksResult = {
  tasks: Task[];
  page: number;
  replace: boolean;
  fromCache: boolean;
};
