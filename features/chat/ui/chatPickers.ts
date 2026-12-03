import * as DocumentPicker from 'expo-document-picker';
import type { ChatAttachmentKind } from '@/lib/conversations';

export type PickedFile = { uri: string; name: string; mime: string; size?: number };

export type PickTarget = 'image' | 'video' | 'gif' | 'file';

const VIDEO_FALLBACK_NAME = 'video.mp4';

/** expo-image-picker is used for the gallery; older binaries fall back to the file picker. */
async function pickFromGallery(target: 'image' | 'video' | 'gif'): Promise<PickedFile[]> {
  try {
    const picker = require('expo-image-picker') as typeof import('expo-image-picker');
    const permission = await picker.requestMediaLibraryPermissionsAsync();
    if (permission && permission.granted === false) throw new Error('دسترسی به گالری داده نشد.');
    const result = await picker.launchImageLibraryAsync({
      mediaTypes: target === 'video' ? ['videos'] : ['images'],
      allowsMultipleSelection: target !== 'video',
      selectionLimit: target === 'video' ? 1 : 6,
      quality: 0.9,
      exif: false,
      // GIFs must keep their animated bytes, so no cropping or resizing step.
      allowsEditing: false,
    });
    if (result.canceled) return [];
    return result.assets.map((asset, index) => ({
      uri: asset.uri,
      name: asset.fileName || (target === 'video' ? VIDEO_FALLBACK_NAME : `${target === 'gif' ? 'gif' : 'photo'}-${index + 1}.${target === 'gif' ? 'gif' : 'jpg'}`),
      mime: asset.mimeType || (target === 'video' ? 'video/mp4' : target === 'gif' ? 'image/gif' : 'image/jpeg'),
      size: asset.fileSize,
    }));
  } catch {
    return pickWithDocuments(target === 'video' ? 'video/*' : target === 'gif' ? 'image/gif' : 'image/*');
  }
}

async function pickWithDocuments(type: string): Promise<PickedFile[]> {
  const result = await DocumentPicker.getDocumentAsync({ type, multiple: true, copyToCacheDirectory: true });
  if (result.canceled) return [];
  return result.assets.map(asset => ({
    uri: asset.uri,
    name: asset.name || 'file',
    mime: asset.mimeType || 'application/octet-stream',
    size: asset.size,
  }));
}

export async function pickAttachments(target: PickTarget): Promise<PickedFile[]> {
  if (target === 'file') return pickWithDocuments('*/*');
  return pickFromGallery(target);
}

/**
 * The upload row needs one of the three attachment kinds. The mime type wins
 * over the tray button, because «عکس یا فیلم» opens one gallery sheet where a
 * learner can pick either a photo or a clip.
 */
export function kindForFile(file: PickedFile, target: PickTarget): ChatAttachmentKind {
  const mime = (file.mime || '').toLowerCase();
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('audio/')) return 'file';
  if (target === 'video') return 'video';
  return 'file';
}

/** A device file name is useful in the chip; strip the folders web sometimes adds. */
export function displayNameOf(file: PickedFile): string {
  const name = (file.name || '').split('/').pop() || '';
  return name || 'فایل پیوست';
}
