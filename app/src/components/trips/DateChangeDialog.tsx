import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppModal from '../common/AppModal';
import Button from '../common/Button';
import colors from '../../theme/colors';
import type { DateChangeOption, DateChangePlan } from '../../api/trips.api';

export type DateChangeDialogPlan = DateChangePlan & {
  oldStart: string;
  oldEnd: string;
  newStart: string;
  newEnd: string;
};

type Props = {
  visible: boolean;
  plan: DateChangeDialogPlan | null;
  submitting?: boolean;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: (mode: 'keep' | 'shift') => void;
};

function parts(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function monthDay(iso: string) {
  return parts(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function rangeLabel(start: string, end: string) {
  const s = parts(start);
  const e = parts(end);
  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
    const mon = s.toLocaleDateString('en-GB', { month: 'short' });
    return `${s.getDate()}\u2013${e.getDate()} ${mon}`;
  }
  return `${monthDay(start)}\u2013${monthDay(end)}`;
}

function noun(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
}

function moveWords(days: number) {
  const n = Math.abs(days);
  return {
    n,
    word: n === 1 ? 'day' : 'days',
    dir: days < 0 ? 'back' : 'forward',
    when: days < 0 ? 'earlier' : 'later',
  };
}

function dateList(dates: string[]) {
  if (dates.length === 0) return '';
  const parsed = dates.map(parts);
  const sameMonth = parsed.every((day) => day.getMonth() === parsed[0].getMonth() && day.getFullYear() === parsed[0].getFullYear());
  if (sameMonth) {
    const days = parsed.map((day) => String(day.getDate()));
    const mon = parsed[0].toLocaleDateString('en-GB', { month: 'short' });
    if (days.length === 1) return `${days[0]} ${mon}`;
    if (days.length === 2) return `${days[0]} and ${days[1]} ${mon}`;
    return `${days.slice(0, -1).join(', ')} and ${days[days.length - 1]} ${mon}`;
  }
  const labels = dates.map(monthDay);
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}`;
}

function twoSubtitle(plan: DateChangeDialogPlan) {
  const oldLen = Math.round((parts(plan.oldEnd).getTime() - parts(plan.oldStart).getTime()) / 86400000);
  const newLen = Math.round((parts(plan.newEnd).getTime() - parts(plan.newStart).getTime()) / 86400000);
  const startShift = Math.round((parts(plan.newStart).getTime() - parts(plan.oldStart).getTime()) / 86400000);
  const length = newLen > oldLen ? 'getting longer' : newLen < oldLen ? 'getting shorter' : 'staying the same length';
  const start = startShift > 0 ? 'starting later' : startShift < 0 ? 'starting earlier' : 'starting the same day';
  return `The trip is ${length} and ${start}.`;
}

function moveDetail(option: DateChangeOption | undefined, shift: ReturnType<typeof moveWords>) {
  const count = option?.moveCount ?? 0;
  const base = `${noun(count, 'activity', 'activities')} move ${shift.dir} by ${shift.n} ${shift.word}.`;
  if ((option?.outsideCount ?? 0) > 0) {
    const leftover = option?.outsideCount ?? 0;
    const fit = leftover === 1 ? "1 doesn't fit" : `${leftover} don't fit`;
    return `${base} ${fit} and wait in "Outside your dates".`;
  }
  return `${base} Times and reminders follow.`;
}

function keepDetail(option: DateChangeOption | undefined, dates: string[]) {
  const stay = option?.stay ?? 0;
  const outside = option?.outsideCount ?? dates.length;
  const listed = dateList(dates);
  const where = listed ? ` (${listed})` : '';
  return `${stay} stay put. ${outside}${where} wait in "Outside your dates".`;
}

function fitDetail(option: DateChangeOption | undefined, shift: ReturnType<typeof moveWords>) {
  const count = option?.moveCount ?? 0;
  const base = `Day 1 stays Day 1: all ${count} move ${shift.dir} by ${shift.n} ${shift.word}.`;
  if ((option?.outsideCount ?? 0) > 0) {
    const leftover = option?.outsideCount ?? 0;
    const fit = leftover === 1 ? "1 doesn't fit" : `${leftover} don't fit`;
    return `${base} ${fit} and wait in "Outside your dates".`;
  }
  return base;
}

export default function DateChangeDialog({
  visible, plan, submitting, confirmLabel = 'Save dates', onCancel, onConfirm,
}: Props) {
  const [selected, setSelected] = useState<'keep' | 'shift'>('keep');

  useEffect(() => {
    if (!plan) return;
    const preferred = plan.defaultMode === 'shift' || plan.defaultMode === 'keep'
      ? plan.defaultMode
      : plan.options?.[0]?.mode;
    setSelected(preferred === 'shift' ? 'shift' : 'keep');
  }, [plan]);

  if (!plan || !visible) return null;

  const variant = plan.variant;
  const shift = moveWords(plan.shiftDays || 0);
  const outside = plan.outside || [];
  const keep = plan.options?.find((option) => option.mode === 'keep');
  const move = plan.options?.find((option) => option.mode === 'shift');
  const title = variant === 'once'
    ? 'Move your plan too?'
    : variant === 'two'
      ? 'How should your plan fit?'
      : 'Update trip dates?';
  const subtitle = variant === 'once'
    ? `Your trip is moving ${shift.n} ${shift.word} ${shift.when}.`
    : variant === 'two'
      ? twoSubtitle(plan)
      : 'Some activities fall outside the new dates.';
  const confirmMode: 'keep' | 'shift' = variant === 'count' ? 'keep' : selected;

  return (
    <AppModal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
            <View style={styles.range}>
              <Text style={styles.oldRange}>{rangeLabel(plan.oldStart, plan.oldEnd)}</Text>
              <Text style={styles.arrow}>{'\u2192'}</Text>
              <Text style={styles.newRange}>{rangeLabel(plan.newStart, plan.newEnd)}</Text>
            </View>

            {variant === 'count' && (
              <>
                <View style={styles.summary}>
                  <SummaryRow count={plan.stay ?? 0} tone="teal" first label={`${(plan.stay ?? 0) === 1 ? 'activity stays' : 'activities stay'} where they are`} />
                  <SummaryRow count={outside.length} tone="amber" label={`${outside.length === 1 ? 'falls' : 'fall'} outside your new dates`} />
                </View>
                {outside.length > 0 && (
                  <View style={styles.list}>
                    {outside.map((item) => (
                      <Text key={item.id} style={styles.listItem}>
                        <Text style={styles.listDate}>{monthDay(item.date)}</Text>
                        {`  \u00b7  ${item.title}`}
                      </Text>
                    ))}
                  </View>
                )}
                <Text style={styles.note}>They will wait in "Outside your dates". Nothing is deleted, and you can place each one on a day later.</Text>
              </>
            )}

            {variant === 'once' && (
              <>
                <Choice selected={selected === 'shift'} title="Move my plan" detail={moveDetail(move, shift)} onPress={() => setSelected('shift')} />
                <Choice selected={selected === 'keep'} title="Keep on old dates" detail={'Activities stay put and wait in "Outside your dates".'} onPress={() => setSelected('keep')} />
                <Text style={styles.note}>Completed activities never move.</Text>
              </>
            )}

            {variant === 'two' && (
              <>
                <Choice selected={selected === 'keep'} title="Keep on their dates" detail={keepDetail(keep, outside.map((item) => item.date))} onPress={() => setSelected('keep')} />
                <Choice selected={selected === 'shift'} title="Fit to new dates" detail={fitDetail(move, shift)} onPress={() => setSelected('shift')} />
                <Text style={styles.note}>Nothing is deleted either way.</Text>
              </>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <Button
              title={submitting ? 'Saving...' : confirmLabel}
              onPress={() => onConfirm(confirmMode)}
              disabled={submitting}
              style={styles.save}
            />
            <Button title="Cancel" variant="outline" onPress={onCancel} disabled={submitting} style={styles.cancel} />
          </View>
        </View>
      </View>
    </AppModal>
  );
}

function SummaryRow({ count, tone, label, first }: { count: number; tone: 'teal' | 'amber'; label: string; first?: boolean }) {
  return (
    <View style={[styles.summaryRow, first && styles.summaryRowFirst]}>
      <View style={[styles.count, tone === 'amber' && styles.countAmber]}>
        <Text style={[styles.countText, tone === 'amber' && styles.countTextAmber]}>{count}</Text>
      </View>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

function Choice({ selected, title, detail, onPress }: { selected: boolean; title: string; detail: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.choice, selected && styles.choiceOn]}>
      <View style={[styles.radio, selected && styles.radioOn]} />
      <View style={styles.choiceText}>
        <Text style={styles.choiceTitle}>{title}</Text>
        <Text style={styles.choiceDetail}>{detail}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  dialog: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
    maxHeight: '86%',
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 12, color: colors.textSecondary, marginTop: 2, marginBottom: 10 },
  range: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10, flexWrap: 'wrap' },
  oldRange: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    color: colors.textSecondary,
    fontSize: 12,
    textDecorationLine: 'line-through',
  },
  arrow: { color: colors.textSecondary, fontSize: 12 },
  newRange: {
    backgroundColor: '#f0fdfa',
    borderWidth: 1,
    borderColor: '#99f6e4',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    color: colors.accentHover,
    fontSize: 12,
    fontWeight: '600',
  },
  summary: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 11, marginBottom: 9 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 7, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  summaryRowFirst: { borderTopWidth: 0 },
  count: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#ccfbf1',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  countAmber: { backgroundColor: '#fef3c7' },
  countText: { fontSize: 12, fontWeight: '700', color: colors.accentHover },
  countTextAmber: { color: '#92400e' },
  summaryLabel: { flex: 1, fontSize: 13, color: colors.textPrimary },
  list: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 9,
  },
  listItem: { fontSize: 12, color: '#92400e', paddingVertical: 2 },
  listDate: { fontWeight: '600' },
  note: { fontSize: 12, color: colors.textSecondary, marginBottom: 12 },
  choice: {
    flexDirection: 'row',
    gap: 9,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 11,
    marginBottom: 7,
  },
  choiceOn: { borderColor: colors.accent, borderWidth: 1.5, backgroundColor: '#f0fdfa' },
  radio: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: '#cbd5e1', marginTop: 2 },
  radioOn: { borderColor: colors.accent, borderWidth: 5 },
  choiceText: { flex: 1 },
  choiceTitle: { fontSize: 13, fontWeight: '700', color: colors.textPrimary },
  choiceDetail: { fontSize: 11, color: colors.textSecondary, marginTop: 1 },
  footer: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 4 },
  save: { flex: 1, borderRadius: 999, paddingVertical: 10 },
  cancel: { borderRadius: 999, paddingVertical: 10, paddingHorizontal: 16 },
});
