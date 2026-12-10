/**
 * SweeFab — draggable floating action button for the Swee AI assistant.
 * The date-change reminder is a sibling of the button: it hides while the
 * button is dragged, so the drag gesture never fights the bubble.
 */
import React, { useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { useChromeInsets } from '../common/ChromeSafeAreaView';
import SweeIcon from '../common/SweeIcon';
import { TAB_BAR_BASE_HEIGHT } from '../common/FloatingTabBar';
import colors from '../../theme/colors';

export type SweeNudge = {
  type: 'A' | 'B' | 'C';
  moveDays: number;
  outsideCount: number;
};

interface SweeFabProps {
  onPress: () => void;
  fabStyle?: object;
  nudge?: SweeNudge | null;
  onNudgePress?: () => void;
  onNudgeDismiss?: () => void;
}

const FAB_FOOTER_GAP = 12;

function nudgeCopy(nudge: SweeNudge) {
  const days = Math.abs(nudge.moveDays);
  const dayWord = days === 1 ? 'day' : 'days';
  if (nudge.type === 'A') {
    return {
      text: `Your trip moved ${days} ${dayWord}. Want me to move your itinerary too?`,
      action: 'Move itinerary',
    };
  }
  if (nudge.type === 'B') {
    const n = nudge.outsideCount;
    const verb = n === 1 ? 'activity is' : 'activities are';
    return {
      text: `${n} ${verb} outside your new dates. Want me to place them?`,
      action: 'Place them',
    };
  }
  const n = nudge.outsideCount;
  const noun = n === 1 ? 'activity' : 'activities';
  return {
    text: `Your dates changed and ${n} ${noun} no longer fit. Fix my itinerary?`,
    action: 'Fix itinerary',
  };
}

export default function SweeFab({ onPress, fabStyle, nudge, onNudgePress, onNudgeDismiss }: SweeFabProps) {
  const insets = useChromeInsets();
  const bottom = TAB_BAR_BASE_HEIGHT + insets.bottom + FAB_FOOTER_GAP;
  const pan = useRef(new Animated.ValueXY()).current;
  const moved = useRef(false);
  const [dragging, setDragging] = useState(false);
  const copy = nudge ? nudgeCopy(nudge) : null;

  const pr = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value,
        });
        pan.setValue({ x: 0, y: 0 });
        moved.current = false;
      },
      onPanResponderMove: (_, g) => {
        if (Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4) {
          if (!moved.current) setDragging(true);
          moved.current = true;
        }
        Animated.event([null, { dx: pan.x, dy: pan.y }], {
          useNativeDriver: false,
        })(_, g);
      },
      onPanResponderRelease: () => {
        pan.flattenOffset();
        setDragging(false);
        if (!moved.current) onPress();
      },
    })
  ).current;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[styles.anchor, { bottom }, { transform: pan.getTranslateTransform() }]}
    >
      {copy && !dragging && (
        <View style={styles.bubble}>
          <View style={styles.bubbleHead}>
            <View style={styles.bubbleIcon}><SweeIcon size={11} color="#fff" /></View>
            <Text style={styles.bubbleName}>Swee</Text>
            <Pressable onPress={onNudgeDismiss} hitSlop={8} accessibilityLabel="Dismiss">
              <Text style={styles.dismiss}>✕</Text>
            </Pressable>
          </View>
          <Text style={styles.bubbleText}>{copy.text}</Text>
          <View style={styles.bubbleActions}>
            <Pressable onPress={onNudgePress} style={styles.primary}>
              <Text style={styles.primaryText}>{copy.action}</Text>
            </Pressable>
            <Pressable onPress={onNudgeDismiss} style={styles.secondary}>
              <Text style={styles.secondaryText}>Not now</Text>
            </Pressable>
          </View>
        </View>
      )}
      <View style={[styles.fab, fabStyle]} {...pr.panHandlers}>
        {nudge ? <View style={styles.dot} /> : null}
        <SweeIcon size={22} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    right: 20,
    alignItems: 'flex-end',
    zIndex: 50,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0d9488',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    elevation: 8,
    shadowColor: '#0d9488',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  dot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#ef4444',
    borderWidth: 2,
    borderColor: '#fff',
    zIndex: 2,
  },
  bubble: {
    width: 236,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.bubbleSweeBorder,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  bubbleHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  bubbleIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleName: { fontSize: 11, fontWeight: '700', color: colors.accentHover },
  dismiss: { marginLeft: 'auto', color: colors.textMuted, fontSize: 13 },
  bubbleText: { fontSize: 13, color: colors.textPrimary, lineHeight: 18, marginBottom: 8 },
  bubbleActions: { flexDirection: 'row', gap: 6 },
  primary: { backgroundColor: colors.accent, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 6 },
  primaryText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  secondary: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  secondaryText: { color: colors.textSecondary, fontSize: 12 },
});
