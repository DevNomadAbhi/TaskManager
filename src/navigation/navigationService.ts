import { createNavigationContainerRef } from '@react-navigation/native';
import { RootStackParamList } from './RootNavigation';

export const navRef = createNavigationContainerRef<RootStackParamList>();

export function navigate(name: keyof RootStackParamList, params?: any) {
  if (navRef.isReady()) {
    navRef.navigate(name, params);
  }
}
