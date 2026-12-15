import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { findViolations, hasEmbeddedMetadata, isEnvironmentFile, MAX_FILE_BYTES } from './policy.mjs';

// --- Minimal synthetic images ---------------------------------------------

function jpeg({ exif }) {
  const parts = [Buffer.from([0xff, 0xd8])];
  const app0 = Buffer.from('JFIF\0\x01\x01\0\0\x01\0\x01\0\0', 'latin1');
  parts.push(Buffer.from([0xff, 0xe0]), u16(app0.length + 2), app0);
  if (exif) {
    const app1 = Buffer.from('Exif\0\0MM\0\x2a\0\0\0\x08', 'latin1');
    parts.push(Buffer.from([0xff, 0xe1]), u16(app1.length + 2), app1);
  }
  parts.push(Buffer.from([0xff, 0xda, 0x00, 0x02, 0xff, 0xd9]));
  return Buffer.concat(parts);
}

function png({ exif }) {
  const chunks = [Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), pngChunk('IHDR', Buffer.alloc(13))];
  if (exif) chunks.push(pngChunk('eXIf', Buffer.from('MM\0\x2a', 'latin1')));
  chunks.push(pngChunk('IDAT', Buffer.alloc(4)), pngChunk('IEND', Buffer.alloc(0)));
  return Buffer.concat(chunks);
}

function webp({ exif }) {
  const chunks = [riffChunk('VP8X', Buffer.alloc(10))];
  if (exif) chunks.push(riffChunk('EXIF', Buffer.from('MM\0\x2a\0', 'latin1'))); // odd length exercises padding
  chunks.push(riffChunk('VP8 ', Buffer.alloc(4)));
  const body = Buffer.concat([Buffer.from('WEBP', 'latin1'), ...chunks]);
  return Buffer.concat([Buffer.from('RIFF', 'latin1'), u32le(body.length), body]);
}

const u16 = (n) => { const b = Buffer.alloc(2); b.writeUInt16BE(n); return b; };
const u32le = (n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
const pngChunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  return Buffer.concat([len, Buffer.from(type, 'latin1'), data, Buffer.alloc(4)]);
};
const riffChunk = (type, data) => Buffer.concat([
  Buffer.from(type, 'latin1'), u32le(data.length), data, data.length % 2 ? Buffer.alloc(1) : Buffer.alloc(0),
]);

/** Runs the policy over an in-memory repository: { path: bytes | { size } }. */
function check(repo) {
  const files = Object.entries(repo).map(([path, value]) => ({
    path,
    size: Buffer.isBuffer(value) ? value.length : value.size,
  }));
  return findViolations(files, (path) => repo[path]).map(({ path, rule }) => `${rule}: ${path}`);
}

// --- Tests ------------------------------------------------------------------

describe('environment files', () => {
  it('rejects real environment files and allows .env.example', () => {
    assert.equal(isEnvironmentFile('.env'), true);
    assert.equal(isEnvironmentFile('.env.local'), true);
    assert.equal(isEnvironmentFile('apps/web/.env.production'), true);
    assert.equal(isEnvironmentFile('.env.example'), false);
    assert.equal(isEnvironmentFile('src/env.ts'), false);
    assert.equal(isEnvironmentFile('.envrc'), false);
  });

  it('reports a committed .env.local', () => {
    assert.deepEqual(check({ '.env.local': Buffer.from('X=1') }), ['environment-file: .env.local']);
  });
});

describe('image formats and locations', () => {
  it('rejects camera and editing masters anywhere, in any letter case', () => {
    assert.deepEqual(check({ 'public/IMG_0001.CR3': Buffer.alloc(1), 'docs/hero.psd': Buffer.alloc(1) }), [
      'forbidden-image-format: public/IMG_0001.CR3',
      'forbidden-image-format: docs/hero.psd',
    ]);
  });

  it('allows clean images in asset and fixture locations', () => {
    const clean = jpeg({ exif: false });
    assert.deepEqual(check({
      'public/logo.png': png({ exif: false }),
      'docs/assets/editor.jpg': clean,
      'tests/fixtures/letter-a.jpeg': clean,
      'src/components/__fixtures__/tile.webp': webp({ exif: false }),
    }), []);
  });

  it('rejects images outside allowed locations', () => {
    assert.deepEqual(check({ 'src/app/photo.jpg': jpeg({ exif: false }) }), ['image-location: src/app/photo.jpg']);
  });

  it('does not treat SVG as a raster image', () => {
    assert.deepEqual(check({ 'src/icon.svg': Buffer.from('<svg/>') }), []);
  });
});

describe('image metadata', () => {
  it('detects EXIF in JPEG, PNG and WebP', () => {
    assert.equal(hasEmbeddedMetadata(jpeg({ exif: true })), true);
    assert.equal(hasEmbeddedMetadata(png({ exif: true })), true);
    assert.equal(hasEmbeddedMetadata(webp({ exif: true })), true);
  });

  it('passes images without EXIF', () => {
    assert.equal(hasEmbeddedMetadata(jpeg({ exif: false })), false);
    assert.equal(hasEmbeddedMetadata(png({ exif: false })), false);
    assert.equal(hasEmbeddedMetadata(webp({ exif: false })), false);
  });

  it('does not throw on truncated or unrelated bytes', () => {
    assert.equal(hasEmbeddedMetadata(Buffer.from([0xff, 0xd8, 0xff])), false);
    assert.equal(hasEmbeddedMetadata(Buffer.from('not an image')), false);
    assert.equal(hasEmbeddedMetadata(Buffer.alloc(0)), false);
  });

  it('reports an allowed-location image that still carries EXIF', () => {
    assert.deepEqual(check({ 'public/team.jpg': jpeg({ exif: true }) }), ['image-metadata: public/team.jpg']);
  });
});

describe('file size', () => {
  it('rejects files over the limit and accepts files at it', () => {
    assert.deepEqual(check({
      'docs/at-limit.pdf': { size: MAX_FILE_BYTES },
      'docs/too-big.pdf': { size: MAX_FILE_BYTES + 1 },
    }), ['file-size: docs/too-big.pdf']);
  });
});
