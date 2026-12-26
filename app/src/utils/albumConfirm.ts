import { showConfirm } from '../store/alertStore';

// Confirm dialogs for custom gallery albums, shared by the album cards and the open album.

export function confirmArchiveAlbum(name: string, onConfirm: () => void) {
  showConfirm({
    title: 'Archive album?',
    message: `Hide "${name}" from your gallery only.\n\nFriends will not see this album on your profile. Restore from Archived.`,
    confirmText: 'Archive',
    onConfirm,
  });
}

export function confirmRestoreAlbum(name: string, onConfirm: () => void) {
  showConfirm({
    title: 'Restore album?',
    message: `Restore "${name}" to your gallery?`,
    confirmText: 'Restore',
    onConfirm,
  });
}

export function confirmDeleteAlbum(name: string, onConfirm: () => void) {
  showConfirm({
    title: 'Delete album permanently?',
    message: `Permanently delete "${name}" from your gallery only.\n\nDoes not delete shared trips or events. This cannot be undone.`,
    confirmText: 'Delete',
    destructive: true,
    onConfirm,
  });
}
