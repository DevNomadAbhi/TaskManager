import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ScreenName } from './ScreenName';
import { MainStackParamList } from './ScreenType';
import TaskDashboardScreen from '../screen/task/TaskDashboardScreen';
import TaskDetailsScreen from '../screen/task/TaskDetailsScreen';
import CreateEditTaskScreen from '../screen/task/CreateEditTaskScreen';

const Stack = createNativeStackNavigator<MainStackParamList>();

const MainNavigation = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name={ScreenName.DashboardScreen}
        component={TaskDashboardScreen}
      />
      <Stack.Screen
        name={ScreenName.TaskDetailScreen}
        component={TaskDetailsScreen}
      />
      <Stack.Screen
        name={ScreenName.CreateEditTaskScreen}
        component={CreateEditTaskScreen}
      />
    </Stack.Navigator>
  );
};

export default MainNavigation;
