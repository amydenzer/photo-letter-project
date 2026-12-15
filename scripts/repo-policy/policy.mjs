// Repository policy checks for ADR-0002 (credentials and photograph handling).
//
// Pure functions: callers provide the list of tracked files and a way to read
// them, so the rules can be tested without a git repository.

export const MAX_FILE_BYTES = 5 * 1024 * 1024;

/** Camera RAW, editing and master formats. These never belong in the repository. */
const FORBIDDEN_IMAGE_EXTENSIONS = new Set([
  'cr2', 'cr3', 'nef', 'arw', 'dng', 'raf', 'orf', 'rw2',
  'tif', 'tiff', 'heic', 'heif', 'psd', 'psb', 'xmp',
]);

/** Raster formats allowed only in known asset and fixture locations. */
const RASTER_IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif']);

/** Formats whose embedded metadata the checker can detect. */
const METADATA_CHECKED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);

const ALLOWED_IMAGE_LOCATIONS = [
  /^public\//,
  /^docs\//,
  /^tests\/fixtures\//,
  /(^|\/)__fixtures__\//,
];

function extensionOf(path) {
  const name = path.split('/').pop();
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

/** True for .env, .env.local, .env.production and similar, but not .env.example. */
export function isEnvironmentFile(path) {
  const name = path.split('/').pop();
  return /^\.env(\..+)?$/.test(name) && name !== '.env.example';
}

/** True when the image bytes contain an EXIF block. Supports JPEG, PNG and WebP. */
export function hasEmbeddedMetadata(bytes) {
  const buf = Buffer.from(bytes);
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) return jpegHasExif(buf);
  if (buf.length >= 8 && buf.subarray(0, 8).equals(PNG_SIGNATURE)) return pngHasExif(buf);
  if (buf.length >= 12 && buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') {
    return webpHasExif(buf);
  }
  return false;
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function jpegHasExif(buf) {
  let offset = 2;
  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff) return false;
    const marker = buf[offset + 1];
    // Start of scan or end of image: no more metadata segments follow.
    if (marker === 0xda || marker === 0xd9) return false;
    const length = buf.readUInt16BE(offset + 2);
    if (marker === 0xe1 && buf.toString('latin1', offset + 4, offset + 10) === 'Exif\0\0') return true;
    offset += 2 + length;
  }
  return false;
}

function pngHasExif(buf) {
  let offset = 8;
  while (offset + 8 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.toString('latin1', offset + 4, offset + 8);
    if (type === 'eXIf') return true;
    if (type === 'IEND') return false;
    offset += 12 + length;
  }
  return false;
}

function webpHasExif(buf) {
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const type = buf.toString('latin1', offset, offset + 4);
    const length = buf.readUInt32LE(offset + 4);
    if (type === 'EXIF') return true;
    offset += 8 + length + (length % 2);
  }
  return false;
}

/**
 * @param {Array<{ path: string, size: number }>} files  tracked files
 * @param {(path: string) => Uint8Array} readFile        reads a tracked file's bytes
 * @returns {Array<{ path: string, rule: string, message: string }>}
 */
export function findViolations(files, readFile) {
  const violations = [];
  const report = (path, rule, message) => violations.push({ path, rule, message });

  for (const { path, size } of files) {
    const ext = extensionOf(path);

    if (isEnvironmentFile(path)) {
      report(path, 'environment-file', 'Environment files hold real credentials. Commit only .env.example.');
    }

    if (FORBIDDEN_IMAGE_EXTENSIONS.has(ext)) {
      report(path, 'forbidden-image-format', `.${ext} files are camera or editing masters. Store them in private Supabase Storage.`);
    }

    if (RASTER_IMAGE_EXTENSIONS.has(ext)) {
      if (!ALLOWED_IMAGE_LOCATIONS.some((pattern) => pattern.test(path))) {
        report(path, 'image-location', 'Images are allowed only in public/, docs/, tests/fixtures/ or __fixtures__/.');
      }
      if (METADATA_CHECKED_EXTENSIONS.has(ext) && hasEmbeddedMetadata(readFile(path))) {
        report(path, 'image-metadata', 'Image contains EXIF metadata (possibly location or camera details). Remove it before committing.');
      }
    }

    if (size > MAX_FILE_BYTES) {
      report(path, 'file-size', `File is ${(size / 1024 / 1024).toFixed(1)} MB; the limit is ${MAX_FILE_BYTES / 1024 / 1024} MB.`);
    }
  }

  return violations;
}
