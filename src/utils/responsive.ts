// packages
import {
  Dimensions,
  PixelRatio,
  Platform
} from 'react-native';

// Retrieve initial screen's width and height
let screenWidth = Dimensions.get('window').width;
let screenHeight = Dimensions.get('window').height;

/**
 * Converts provided font size depending on current device's screen width.
 * @param fontSize number - The font size to convert
 * @returns number - Calculated font size
 */
const convertFontScale = (fontSize: number): number => {
  const baseSize = Platform.select({ ios: 375, android: 420 }) ?? 375;
  return fontSize * (screenWidth / baseSize);
};

/**
 * Converts provided width percentage to dp.
 * @param widthPercent string - Percentage of screen width (e.g., "50%")
 * @returns number - Calculated dp value
 */
const widthPercentageToDP = (widthPercent: string): number => {
  const elemWidth = parseFloat(widthPercent);
  return PixelRatio.roundToNearestPixel((screenWidth * elemWidth) / 100);
};

/**
 * Converts provided height percentage to dp.
 * @param heightPercent string - Percentage of screen height (e.g., "50%")
 * @returns number - Calculated dp value
 */
const heightPercentageToDP = (heightPercent: string): number => {
  const elemHeight = parseFloat(heightPercent);
  return PixelRatio.roundToNearestPixel((screenHeight * elemHeight) / 100);
};

let dimensionChangeListener: (() => void) | null = null;

/**
 * Listens for orientation changes and updates component state.
 * @param that ComponentWithSetState - Reference to the component
 */
/**
 * Removes the orientation change listener.
 */
const removeOrientationListener = (): void => {
  if (dimensionChangeListener) {
    dimensionChangeListener();
    dimensionChangeListener = null;
  }
};

// Base scaling factors
const widthBaseScale = screenWidth / 390;
const heightBaseScale = screenHeight / 844;

function normalize(size: number, based: 'width' | 'height' = 'width'): number {
  const newSize =
    based === 'height' ? size * heightBaseScale : size * widthBaseScale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
}

// Utility functions
const widthPixel = (size: number): number => normalize(size, 'width');
const heightPixel = (size: number): number => normalize(size, 'height');
const fontPixel = (size: number): number => heightPixel(size);
const pixelSizeVertical = (size: number): number => heightPixel(size);
const pixelSizeHorizontal = (size: number): number => widthPixel(size);

// Export utilities
export {
  convertFontScale, fontPixel, heightPercentageToDP, heightPixel, pixelSizeHorizontal, pixelSizeVertical, removeOrientationListener, widthPercentageToDP, widthPixel
};
