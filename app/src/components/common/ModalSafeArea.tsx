import React from 'react';
import { Platform, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Safe-area padding for full-screen content inside a modal.
 *
 * On iOS the native SafeAreaView looks up the native view tree for its provider. A modal
 * (and the FullWindowOverlay that StackedModal uses) lives outside that tree, so it can end
 * up with no padding and leave the top buttons under the status bar / Dynamic Island, where
 * they cannot be tapped. The hook reads the insets from React context, which works anywhere.
 */
export default function ModalSafeArea({ children, style, edges = ['top', 'bottom'] }: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  edges?: ('top' | 'bottom')[];
}) {
  const insets = useSafeAreaInsets();
  if (Platform.OS !== 'ios') {
    return <SafeAreaView edges={edges} style={style}>{children}</SafeAreaView>;
  }
  return (
    <View
      style={[
        style,
        {
          paddingTop: edges.includes('top') ? insets.top : 0,
          paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
        },
      ]}
    >
      {children}
    </View>
  );
}
