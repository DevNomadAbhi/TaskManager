import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { heightPixel, widthPixel } from '../utils/responsive';

interface RootContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  mainContainerStyle?: ViewStyle;
  scroll?: boolean;
  paddingHNone?: boolean;
  paddingNone?: boolean;
  scrollContentStyle?: ViewStyle;
  enableKeyboardScrollView?: boolean;
  keyboardMode?: any;
  paddingVNone?: boolean;
  isBounces?: boolean;
}

export const RootContainer: React.FC<RootContainerProps> = ({
  children,
  style,
  scroll,
  paddingHNone,
  paddingNone,
  paddingVNone,
  scrollContentStyle,
  mainContainerStyle,
  keyboardMode = 'none',
  isBounces,
}) => {
  const insets = useSafeAreaInsets();
  const safeAreaStyle: ViewStyle = {
    paddingBottom: insets.bottom,
  };
  const dynamicScrollContentStyle: ViewStyle = {
    paddingVertical: paddingNone ? 0 : heightPixel(10),
    paddingHorizontal: paddingHNone || paddingNone ? 0 : widthPixel(24),
  };
  const dynamicContainerStyle: ViewStyle = {
    paddingHorizontal: paddingHNone || paddingNone ? 0 : widthPixel(24),
    paddingVertical: paddingVNone ? 0 : heightPixel(0),
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, mainContainerStyle, safeAreaStyle]}
    >
      <StatusBar
        backgroundColor={'#fff'}
        translucent={false}
        barStyle={'dark-content'}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
        style={styles.flex}
      >
        {scroll ? (
          <ScrollView
            bounces={isBounces}
            keyboardDismissMode={keyboardMode}
            contentInsetAdjustmentBehavior="automatic"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.scrollContent,
              dynamicScrollContentStyle,
              scrollContentStyle,
            ]}
            style={[styles.container, style]}
          >
            {children}
          </ScrollView>
        ) : (
          <View
            style={[
              styles.container,
              dynamicContainerStyle,
              style,
            ]}
          >
            {children}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#fff',
    flex: 1,
    paddingTop: 0,
  },
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
  },
});
