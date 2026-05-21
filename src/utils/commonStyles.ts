import { Platform, ViewStyle } from 'react-native';

export const CommonStyles = {
  rowSpaceBetween: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  alignCenter: {
    alignItems: 'center' as const,
  },
  rowSpace: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
  },
  rowCenter: {
    flexDirection: 'row' as const,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  itemCenter: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  },
  rowAlignStart: {
    flexDirection: 'row' as const,
    justifyContent: 'flex-start' as const,
    alignItems: 'center' as const,
  },
  rowAlignEnd: {
    flexDirection: 'row' as const,
    justifyContent: 'flex-end' as const,
    alignItems: 'center' as const,
  },
  columnCenter: {
    flexDirection: 'column' as const,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  columnAlignStart: {
    flexDirection: 'column' as const,
    justifyContent: 'flex-start' as const,
    alignItems: 'center' as const,
  },
  columnAlignEnd: {
    flexDirection: 'column' as const,
    justifyContent: 'flex-end' as const,
    alignItems: 'center' as const,
  },
  justifyCenter: {
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  wrapFlexCenter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  } as ViewStyle,
  flexjustifyCenter: {
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    flex: 1,
  },
  fullWidth: {
    width: '100%' as const,
  },
  fullHeight: {
    height: '100%',
  },
  flex1: {
    flex: 1,
  },
  shadow: {
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
    backgroundColor: '#fff',
    borderRadius: 16,
  },
};
