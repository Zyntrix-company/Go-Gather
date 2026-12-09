/**
 * DetailHeroCard — shared hero card for Trip & Event detail screens.
 *
 * White card in the same style as the Home trip/event cards (UnifiedCard):
 *   - Square photo (left), name + location (pin) + dates (calendar) (middle)
 *   - Days counter + edit pencil button (right column)
 *   - Divider, then stats row: members | docs | photos | expenses
 */
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Platform, ImageSourcePropType } from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { PenIcon } from './Icons';
import StackedAvatars from './StackedAvatars';
import CachedImage from './CachedImage';
import { PinIcon, CalendarIcon } from './Icons';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DetailHeroCardProps {
  name: string;
  /** e.g. "15 Apr 2026" or "May 15 - May 20" */
  dateLine: string;
  location: string;
  dayCount: number;
  /** e.g. "Days to go" | "Today!" | "Days ago" */
  dayLabel: string;
  /** When true, hides the number and shows dayLabel as a pill (e.g. "Ongoing", "Today") */
  statusOnly?: boolean;
  memberCount: number;
  memberAvatars?: { id: string; uri: string }[];
  docCount: number;
  photoCount: number;
  /** Pre-formatted expense label; omit badge when null/empty/zero */
  totalExpenses?: number | string | null;
  /** Optional tag badge text (e.g. event type) */
  typeBadge?: string;
  /** Background color for the type badge pill */
  typeBadgeColor?: string;
  onEdit?: () => void;
  /** Destination photo (e.g. trip.bannerImageUrl) */
  imageUri?: string | null;
  /** Shown when imageUri is missing or fails to load */
  imageFallback?: ImageSourcePropType;
}

// ─── Stat Icon Helpers ───────────────────────────────────────────────────────

function MembersIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <Path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100 8 4 4 0 000-8z" stroke="#009788" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="#009788" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function DocsIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <Path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="#009788" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M14 2v6h6" stroke="#009788" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function PhotosIcon() {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <Rect x={3} y={3} width={18} height={18} rx={2} stroke="#009788" strokeWidth={2} />
      <Circle cx={8.5} cy={8.5} r={1.5} fill="#009788" />
      <Path d="M21 15l-5-5L5 21" stroke="#009788" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function DetailHeroCard({
  name,
  dateLine,
  location,
  dayCount,
  dayLabel,
  statusOnly = false,
  memberCount,
  memberAvatars = [],
  docCount,
  photoCount,
  totalExpenses = null,
  typeBadge,
  typeBadgeColor = '#fef3c7',
  onEdit,
  imageUri,
  imageFallback,
}: DetailHeroCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => { setImgFailed(false); }, [imageUri]);

  const expenseDisplay = (() => {
    if (totalExpenses == null || totalExpenses === '') return null;
    if (typeof totalExpenses === 'number') {
      return totalExpenses > 0 ? totalExpenses.toFixed(0) : null;
    }
    if (totalExpenses === '0') return null;
    return totalExpenses;
  })();

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        {/* Left — square photo */}
        {imageUri && !imgFailed ? (
          <CachedImage uri={imageUri} style={styles.img} resizeMode="cover" onError={() => setImgFailed(true)} />
        ) : imageFallback ? (
          <Image source={imageFallback} style={styles.img} resizeMode="cover" />
        ) : (
          <View style={[styles.img, styles.imgPlaceholder]} />
        )}

        {/* Middle — info */}
        <View style={styles.info}>
          {!!typeBadge && (
            <View style={[styles.typeBadge, { backgroundColor: typeBadgeColor }]}>
              <Text style={styles.typeBadgeText}>{typeBadge.toUpperCase()}</Text>
            </View>
          )}
          <Text style={styles.name} numberOfLines={2}>{name}</Text>
          {!!location && (
            <View style={styles.infoRow}>
              <PinIcon color="#0d9488" size={13} />
              <Text style={styles.infoText} numberOfLines={2}>{location}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <CalendarIcon color="#f97316" size={13} />
            <Text style={styles.infoText} numberOfLines={1}>{dateLine}</Text>
          </View>
        </View>

        {/* Right — edit pencil on top, days below */}
        <View style={styles.right}>
          {onEdit ? (
            <TouchableOpacity
              onPress={onEdit}
              style={styles.pencilBtn}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <PenIcon color="#009788" size={17} />
            </TouchableOpacity>
          ) : <View style={styles.pencilBtn} />}
          <View style={styles.daysArea}>
            {statusOnly ? (
              <Text style={styles.statusPillText}>{dayLabel}</Text>
            ) : (
              <>
                <Text style={styles.daysNumber}>{dayCount}</Text>
                <Text style={styles.daysLabel}>{dayLabel.toUpperCase()}</Text>
              </>
            )}
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.memberStackRow}>
          <StackedAvatars
            avatars={memberAvatars}
            totalCount={memberCount}
            maxVisible={2}
            size={26}
            overlap={7}
            counterStyle="soft"
            containerStyle={styles.memberAvatarStack}
          />
          <View style={styles.memberCountChip}>
            <MembersIcon />
            <Text style={styles.statTxt}>{memberCount}</Text>
          </View>
        </View>
        <View style={styles.statBadge}>
          <DocsIcon />
          <Text style={styles.statTxt}>{docCount}</Text>
        </View>
        <View style={styles.statBadge}>
          <PhotosIcon />
          <Text style={styles.statTxt}>{photoCount}</Text>
        </View>
        {expenseDisplay != null && (
          <View style={[styles.statBadge, styles.expenseStatBadge]}>
            <Text
              style={styles.statTxt}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}>
              {expenseDisplay}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 6,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EEF2F7',
    paddingHorizontal: 11,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
  },
  img: {
    width: 84,
    height: 84,
    borderRadius: 12,
    flexShrink: 0,
  },
  imgPlaceholder: {
    backgroundColor: '#f1f5f9',
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: 4,
    justifyContent: 'center',
  },
  typeBadge: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#009788',
    letterSpacing: 0.5,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#009788',
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: '#64748b',
  },
  right: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    minWidth: 64,
  },
  daysArea: {
    alignItems: 'flex-end',
  },
  daysNumber: {
    fontSize: 24,
    fontWeight: '600',
    color: '#009788',
    lineHeight: 28,
  },
  daysLabel: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  pencilBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#009788',
    letterSpacing: 0.2,
  },
  divider: {
    height: 1,
    backgroundColor: '#EEF2F7',
    marginTop: 12,
    marginBottom: 10,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#f1f5f9',
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  expenseStatBadge: {
    flexShrink: 1,
    maxWidth: '100%',
  },
  statTxt: {
    fontSize: 11,
    fontWeight: '400',
    color: '#050505',
  },
  memberStackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 0,
    marginRight: 2,
  },
  memberAvatarStack: {
    zIndex: 2,
  },
  memberCountChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f1f5f9',
    borderRadius: 999,
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 4,
    marginLeft: -10,
    zIndex: 1,
  },
});
