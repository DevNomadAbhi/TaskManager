import Toast from 'react-native-toast-message';
import { fontPixel } from '../utils/responsive';

export const showToast = {
  success: (message: string) => {
    Toast.show({
      type: 'success',
      text1: message,
      text1Style: {
        color: 'green',
        fontWeight: '500',
        fontSize: fontPixel(14),
      },
      position: 'bottom',
    });
  },

  error: (message: string) => {
    Toast.show({
      type: 'error',
      text1: message,
      text1Style: {
        color: 'red',
        fontWeight: '500',
        fontSize: fontPixel(14),
      },
      position: 'bottom',
    });
  },
};
