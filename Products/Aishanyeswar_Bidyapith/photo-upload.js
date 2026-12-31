import {normalizeName} from './helpers.js';

const FEAST = 'BatchFeast27';

// The key is case-insensitive and safe for both a Firestore document and a file name.
// Keep non-Latin letters and accents rather than discarding a classmate's name.
export function photoNameKey(name) {
  return normalizeName(name ?? '').normalize('NFKC').toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '_')
    .replace(/^_+|_+$/g, '').slice(0, 100) || 'person';
}

export function originalExtension(file) {
  const extensions = {
    'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp',
    'image/avif': 'avif', 'image/heic': 'heic', 'image/heif': 'heif',
    'image/gif': 'gif', 'image/bmp': 'bmp', 'image/tiff': 'tiff'
  };
  const ext = /\.([a-z0-9]{1,8})$/i.exec(file.name || '')?.[1]?.toLowerCase();
  const expected = extensions[file.type];
  if (expected) return (expected === 'jpg' && ext === 'jpeg') ? 'jpeg' : expected;
  return ext || 'image';
}

export async function reservePhotoNumber(backend, name) {
  const {db, fs} = backend;
  const key = photoNameKey(name);
  const marker = fs.doc(db, FEAST, 'photoNames');
  const counter = fs.doc(db, FEAST, 'photoNames', 'records', key);
  const number = await fs.runTransaction(db, async tx => {
    const snap = await tx.get(counter);
    const last = snap.exists() ? snap.data().last : 0;
    if (!Number.isSafeInteger(last) || last < 0 || last >= Number.MAX_SAFE_INTEGER) {
      throw new Error('Cannot reserve a photo name.');
    }
    const next = last + 1;
    tx.set(marker, {recordType:'photoNames'}, {merge:true});
    tx.set(counter, {last:next});
    return next;
  });
  const suffix = String(number).padStart(2,'0');
  return {key, number, originalStem:'original_'+key+'_'+suffix, editedStem:'edited_'+key+'_'+suffix};
}

// Keep delivery IDs random. The multipart filename sets the human-readable
// Media Library name when the preset uses the uploaded filename as display name.
export function randomPhotoId() {
  return 'photo_' + crypto.randomUUID().replace(/-/g,'');
}

export async function uploadNamedPhoto(cloudinary, blob, filename, publicId, fetcher = fetch) {
  const body = new FormData();
  body.append('file', blob, filename);
  body.append('upload_preset', cloudinary.uploadPreset);
  body.append('public_id', publicId);
  if (cloudinary.folder) body.append('asset_folder', cloudinary.folder);
  const response = await fetcher(
    'https://api.cloudinary.com/v1_1/' + encodeURIComponent(cloudinary.cloudName) + '/image/upload',
    {method:'POST', body}
  );
  const result = await response.json().catch(() => ({}));
  const prefix = 'https://res.cloudinary.com/'+cloudinary.cloudName+'/image/upload/';
  if (!response.ok || typeof result.secure_url !== 'string' ||
      !result.secure_url.startsWith(prefix) || result.secure_url.length > 1500) {
    throw new Error(result.error?.message ? 'Cloudinary: '+result.error.message : 'Cloudinary rejected the upload. Check the unsigned preset.');
  }
  // A retry of the same randomly reserved ID is safe; never accept a different ID.
  if (typeof result.public_id !== 'string' || result.public_id.split('/').at(-1) !== publicId) {
    throw new Error('Cloudinary changed the asset ID. Check the upload preset.');
  }
  // A preset that applies an incoming resize/re-encode would defeat lossless original storage.
  if (typeof result.bytes !== 'number' || result.bytes !== blob.size) {
    throw new Error('Cloudinary changed the file size. Remove incoming transformations from the upload preset.');
  }
  return result.secure_url;
}
