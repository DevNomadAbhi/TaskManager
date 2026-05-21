import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AuthNavigation from './AuthNavigation';
import MainNavigation from './MainNavigation';
import { useAppSelector } from '../hooks/useAppSelector';

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();

const RootNavigation = () => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <RootStack.Screen name="Auth" component={AuthNavigation} />
      ) : (
        <RootStack.Screen name="Main" component={MainNavigation} />
      )}
    </RootStack.Navigator>
  );
};

export default RootNavigation;
