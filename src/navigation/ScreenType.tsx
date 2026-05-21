import { ScreenName } from './ScreenName';

export type AuthStackParamList = {
  [ScreenName.LoginScreen]: undefined;
};
export type MainStackParamList = {
  [ScreenName.DashboardScreen]: undefined;
  [ScreenName.TaskDetailScreen]: { taskId: number };
  [ScreenName.CreateEditTaskScreen]: { taskId?: number } | undefined;
};
