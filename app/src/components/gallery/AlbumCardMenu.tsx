import React, { useRef, useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Pressable, Dimensions } from 'react-native';
import { MoreVertical } from 'lucide-react-native';
import Modal from '../common/StackedModal';
import { CardMenu } from '../common/Cards';

/**
 * ⋮ button for the top-right corner of a custom album card, with the same dropdown as the
 * trip / event cards. Render it beside the card's touchable (not inside), so a tap on it
 * does not open the album.
 */
export default function AlbumCardMenu({ archiveLabel = 'Archive', onArchive, onDelete }: {
  archiveLabel?: string;
  onArchive: () => void;
  onDelete: () => void;
}) {
  const btnRef = useRef<View>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, right: 16 });

  const openMenu = () => {
    btnRef.current?.measureInWindow((x, y, w, h) => {
      setPos({ top: y + h + 4, right: Math.max(8, Dimensions.get('window').width - (x + w)) });
      setOpen(true);
    });
  };
  const closeThen = (fn: () => void) => () => { setOpen(false); fn(); };

  return (
    <>
      <TouchableOpacity
        ref={btnRef}
        style={styles.btn}
        onPress={openMenu}
        activeOpacity={0.7}
        accessibilityLabel="Album options"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <MoreVertical size={14} color="#fff" strokeWidth={2} />
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setOpen(false)}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)}>
          <CardMenu
            archiveLabel={archiveLabel}
            onArchive={closeThen(onArchive)}
            onDelete={closeThen(onDelete)}
            containerStyle={pos}
          />
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  btn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.52)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
