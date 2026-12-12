import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/**
 * The itinerary timeline used by Trip Detail's Activities tab and by Swee's itinerary
 * messages — one component so the two can never drift apart.
 */

export type TimelineItem = {
  id: string;
  /** "HH:MM" or '' */
  time: string;
  title: string;
  /** Extra lines (place, description). Shown when the row is tapped and no onPress is given. */
  detail?: string[];
  onPress?: () => void;
};

export type TimelineDay = {
  /** Unique key; also what collapsed state is keyed by. */
  key: string;
  label: string;
  items: TimelineItem[];
};

const ChevDown = ({ color = '#0d9488' }: { color?: string }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path d="M6 9l6 6 6-6" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
const ChevUp = ({ color = '#0d9488' }: { color?: string }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path d="M18 15l-6-6-6 6" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export default function ActivityTimeline({
  days,
  collapsed,
  onToggleDay,
}: {
  days: TimelineDay[];
  collapsed: Set<string>;
  onToggleDay: (key: string) => void;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <View>
      {days.map((day, index) => {
        const isCollapsed = collapsed.has(day.key);
        const isLast = index === days.length - 1;
        return (
          <View key={day.key} style={!isLast && { paddingBottom: 8 }}>
            <View style={styles.timelineRow}>
              <View style={styles.timelineRail}>
                <View style={styles.timelineDot} />
              </View>
              <TouchableOpacity style={[styles.timelineContent, styles.actDateRow]} onPress={() => onToggleDay(day.key)} activeOpacity={0.7}>
                <Text style={styles.actDateLabel}>{day.label}</Text>
                {isCollapsed ? <ChevDown /> : <ChevUp />}
              </TouchableOpacity>
            </View>
            {!isCollapsed && (
              <View style={styles.actItemsWrap}>
                {day.items.map((item, idx) => {
                  const hasDetail = !!item.detail?.length;
                  const expanded = expandedId === item.id;
                  const onPress = item.onPress ?? (hasDetail ? () => setExpandedId(expanded ? null : item.id) : undefined);
                  return (
                    <View key={item.id}>
                      <View style={styles.timelineRow}>
                        <View style={styles.timelineRail}>
                          <View style={styles.timelineConnectorDot} />
                        </View>
                        <TouchableOpacity
                          style={[styles.timelineContent, styles.actItemRow, idx === day.items.length - 1 && { marginBottom: 0 }]}
                          onPress={onPress}
                          disabled={!onPress}
                          activeOpacity={0.7}>
                          <Text style={[styles.actItemLine, styles.actTimeLabel]}>{item.time || '     '}</Text>
                          <Text style={[styles.actItemLine, styles.actItemTitle]} numberOfLines={expanded ? undefined : 1}>{item.title}</Text>
                        </TouchableOpacity>
                      </View>
                      {expanded && hasDetail && (
                        <View style={styles.timelineRow}>
                          <View style={styles.timelineRail} />
                          <View style={[styles.timelineContent, styles.actDetailWrap]}>
                            {item.detail!.map((line, i) => (
                              <Text key={i} style={styles.actDetailLine}>{line}</Text>
                            ))}
                          </View>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

// Styles are the ones Trip Detail's Activities tab has always used.
const styles = StyleSheet.create({
  timelineRow: { flexDirection: 'row', alignItems: 'center' },
  timelineRail: { width: 16, alignItems: 'center', justifyContent: 'center' },
  timelineDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#0d9488' },
  timelineConnectorDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#0d9488' },
  timelineContent: { flex: 1 },

  actDateRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4, paddingHorizontal: 4, marginBottom: 2 },
  actDateLabel: { fontSize: 13, fontWeight: '600', color: '#0d9488' },
  actItemsWrap: { marginTop: 2, paddingBottom: 4 },
  actItemRow: { flexDirection: 'row', alignItems: 'center', marginLeft: 2, paddingVertical: 5, paddingLeft: 4, paddingRight: 4, borderWidth: 1, borderColor: 'transparent', borderRadius: 10, backgroundColor: 'transparent', gap: 8, marginBottom: 2 },
  // Same type as the home-card location text (13px / 16 / normal), in black.
  actItemLine: { fontSize: 13, lineHeight: 16, fontWeight: '400', color: '#000000' },
  actTimeLabel: { minWidth: 44 },
  actItemTitle: { flex: 1 },
  actDetailWrap: { marginLeft: 2, paddingLeft: 56, paddingRight: 4, paddingBottom: 4 },
  actDetailLine: { fontSize: 13, lineHeight: 16, fontWeight: '400', color: '#000000', marginTop: 1 },
});
