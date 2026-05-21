import NetInfo from '@react-native-community/netinfo';
import {
  FetchTasksResult,
  PendingTaskMutation,
  Task,
} from '../domain/types';
import { fetchTasksApi, syncTaskMutationApi } from '../../../network/taskApi';
import { readStoredTasks } from '../../../storage/mmkvStorage';

export const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong';
};

const getIsOnline = async () => {
  const networkState = await NetInfo.fetch();

  return Boolean(
    networkState.isConnected && networkState.isInternetReachable !== false,
  );
};

export const hydrateTasksUseCase = async (): Promise<Task[]> => {
  return readStoredTasks();
};

export const fetchTasksUseCase = async ({
  page,
  replace,
}: {
  page: number;
  replace: boolean;
}): Promise<FetchTasksResult> => {
  const isOnline = await getIsOnline();

  if (!isOnline) {
    return {
      tasks: readStoredTasks(),
      page: 1,
      replace: true,
      fromCache: true,
    };
  }

  try {
    return {
      tasks: await fetchTasksApi(page),
      page,
      replace,
      fromCache: false,
    };
  } catch (error) {
    const cached = readStoredTasks();

    if (cached.length > 0) {
      return {
        tasks: cached,
        page: 1,
        replace: true,
        fromCache: true,
      };
    }

    throw error;
  }
};

export const syncPendingTasksUseCase = async (
  pendingMutations: PendingTaskMutation[],
) => {
  const isOnline = await getIsOnline();

  if (!isOnline) {
    throw new Error('No internet connection');
  }

  await Promise.all(pendingMutations.map(syncTaskMutationApi));
};
