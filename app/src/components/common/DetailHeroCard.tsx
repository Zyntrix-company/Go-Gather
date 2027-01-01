/**
 * DetailHeroCard — shared hero card for Trip & Event detail screens.
 *
 * White card in the same style as the Home trip/event cards (UnifiedCard):
 *   - Square photo (left), name + location (pin) + dates (calendar) (middle)
 *   - Days counter + edit pencil button (right column)
 *   - Stats row (horizontal divider above, no vertical lines): members | photos | expenses
 */
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Platform, Modal, Pressable, Dimensions, ImageSourcePropType } from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { MoreVertical } from 'lucide-react-native';
import { PinIcon, CalendarIcon, PenIcon } from './Icons';
import { CardMenu } from './Cards';
import StackedAvatars from './StackedAvatars';
import CachedImage from './CachedImage';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DetailHeroCardProps {
  name: string;
  /** e.g. "15 Apr 2026" or "May 15 - May 20" */
  dateLine: string;
  location: string;
  dayCount: number;
  /** e.g. "Days to go" | "Today!" | "Days ago" */
  dayLabel: string;
  /** When true, hides the number and shows dayLabel as a pill (e.g. "ACTIVE", "Today") */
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
  /** Shows a pencil button beside the kebab. */
  onEdit?: () => void;
  /** Screen-reader label for the pencil. */
  editLabel?: string;
  /** Kebab menu actions. The kebab button shows only when at least one is given. */
  onArchive?: () => void;
  archiveLabel?: string;
  onDelete?: () => void;
  /** Destination photo (e.g. trip.bannerImageUrl) */
  imageUri?: string | null;
  /** Shown when imageUri is missing or fails to load */
  imageFallback?: ImageSourcePropType;
}

// ─── Stat Icon Helpers ───────────────────────────────────────────────────────

function MembersIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100 8 4 4 0 000-8z" stroke="#009788" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="#009788" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function DocsIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="#009788" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M14 2v6h6" stroke="#009788" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
function PhotosIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Rect x={3} y={3} width={18} height={18} rx={2} stroke="#009788" strokeWidth={2} />
      <Circle cx={8.5} cy={8.5} r={1.5} fill="#009788" />
      <Path d="M21 15l-5-5L5 21" stroke="#009788" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function WalletIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M20 7H5a2 2 0 010-4h13v4zM3 5v14a2 2 0 002 2h15a1 1 0 001-1V8a1 1 0 00-1-1" stroke="#009788" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M16.5 14.5h.01" stroke="#009788" strokeWidth={3} strokeLinecap="round" />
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
  editLabel = 'Edit',
  onArchive,
  archiveLabel = 'Archive',
  onDelete,
  imageUri,
  imageFallback,
}: DetailHeroCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, right: 16 });
  const kebabRef = useRef<View>(null);
  const hasMenu = !!(onArchive || onDelete);
  const closeThen = (fn?: () => void) => () => { setMenuOpen(false); fn?.(); };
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
    <View style={[styles.wrapper, menuOpen && { zIndex: 100 }]}>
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
              <PinIcon color="#0d9488" size={12} />
              <Text style={[styles.infoText, styles.locationText]} numberOfLines={1} ellipsizeMode="tail">{location}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <CalendarIcon color="#f97316" size={12} />
            <Text style={styles.infoText} numberOfLines={1}>{dateLine}</Text>
          </View>
        </View>

        {/* Right — edit pencil + kebab on top, days to go below */}
        <View style={styles.right}>
          <View style={styles.topBtns}>
          {onEdit ? (
            <TouchableOpacity
              onPress={onEdit}
              style={styles.kebabBtn}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={editLabel}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 3 }}>
              <PenIcon color="#0d9488" size={12} />
            </TouchableOpacity>
          ) : null}
          {hasMenu ? (
            <TouchableOpacity
              ref={kebabRef}
              onPress={() => {
                // Measure the button so the menu can open right under it in a full-screen
                // overlay, which lets a tap anywhere else close it.
                kebabRef.current?.measureInWindow((x, y, w, h) => {
                  setMenuPos({ top: y + h + 4, right: Math.max(8, Dimensions.get('window').width - (x + w)) });
                  setMenuOpen(true);
                });
              }}
              style={styles.kebabBtn}
              activeOpacity={0.7}
              accessibilityLabel="More options"
              hitSlop={{ top: 8, bottom: 8, left: 3, right: 8 }}>
              <MoreVertical size={12} color="#64748b" strokeWidth={1.6} />
            </TouchableOpacity>
          ) : null}
          </View>
          <View style={styles.daysArea}>
            {statusOnly ? (
              <Text style={styles.statusPillText}>{dayLabel}</Text>
            ) : (
              <>
                <Text style={styles.daysNumber}>{dayCount}</Text>
                <Text style={styles.daysLabel}>{(dayCount === 1 ? dayLabel.replace(/days/i, 'Day') : dayLabel).toUpperCase()}</Text>
              </>
            )}
          </View>
        </View>
      </View>

      <View style={styles.divider} />
      {/* Footer — members | photos | expenses (horizontal divider above, no vertical lines) */}
      <View style={styles.statsRow}>
        <View style={[styles.statCol, styles.statColStart]}>
          <MembersIcon />
          <Text style={styles.statTxt}>{memberCount}</Text>
          <StackedAvatars
            avatars={memberAvatars}
            totalCount={memberCount}
            maxVisible={3}
            size={22}
            overlap={8}
            showCounter={false}
          />
        </View>
        <View style={styles.statCol}>
          <PhotosIcon />
          <Text style={styles.statTxt}>{photoCount}</Text>
        </View>
        <View style={styles.statCol}>
          <WalletIcon />
          <Text style={styles.statTxt} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
            {expenseDisplay ?? '0'}
          </Text>
        </View>
      </View>
    </View>
    <Modal visible={menuOpen} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setMenuOpen(false)}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenuOpen(false)}>
        <CardMenu
          archiveLabel={archiveLabel}
          onArchive={onArchive ? closeThen(onArchive) : undefined}
          onDelete={onDelete ? closeThen(onDelete) : undefined}
          containerStyle={{ top: menuPos.top, right: menuPos.right }}
        />
      </Pressable>
    </Modal>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 16,
    marginBottom: 6,
    position: 'relative',
    zIndex: 1,
  },
  card: {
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
    gap: 8,
  },
  img: {
    width: 60,
    height: 60,
    borderRadius: 12,
    flexShrink: 0,
  },
  imgPlaceholder: {
    backgroundColor: '#f1f5f9',
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: 3,
    // Same as the home card: photo height, lines spread evenly top to bottom.
    minHeight: 60,
    justifyContent: 'space-between',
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
    fontSize: 15,
    fontWeight: '500',
    color: '#009788',
    lineHeight: 18,
    marginTop: -2,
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
    lineHeight: 15,
    color: '#64748b',
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
  },
  locationText: {
    fontSize: 13,
    lineHeight: 16,
  },
  right: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    minHeight: 60,
    flexShrink: 0,
  },
  daysArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 16,
  },
  daysNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0d9488',
  },
  daysLabel: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  topBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  kebabBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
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
    marginTop: 10,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  statColStart: {
    // Centered like the photos/expenses columns; a little wider so the avatars fit.
    justifyContent: 'center',
    flex: 1.3,
  },
  statTxt: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0f172a',
  },
});
