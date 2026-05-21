import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ScreenName } from './ScreenName';
import { AuthStackParamList } from './ScreenType';
import LoginScreen from '../screen/auth/LoginScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

// enableScreens();
const AuthNavigation = () => {
  return (
    <Stack.Navigator
      initialRouteName={ScreenName.LoginScreen}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name={ScreenName.LoginScreen} component={LoginScreen} />
    </Stack.Navigator>
  );
};
export default AuthNavigation;
