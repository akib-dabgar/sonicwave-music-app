/* eslint-disable no-bitwise */
export interface ParsedAudioTags {
  title?: string;
  artist?: string;
  album?: string;
  genre?: string;
}

function decodeBase64ToBytes(base64: string): Uint8Array {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = base64.replace(/[^A-Za-z0-9+/=]/g, '');
  const len = clean.length;
  let padding = 0;
  if (clean.endsWith('==')) {
    padding = 2;
  } else if (clean.endsWith('=')) {
    padding = 1;
  }

  const outLen = Math.floor((len * 3) / 4) - padding;
  const bytes = new Uint8Array(Math.max(0, outLen));
  let p = 0;

  for (let i = 0; i < len; i += 4) {
    const a = chars.indexOf(clean[i]);
    const b = chars.indexOf(clean[i + 1]);
    const c = clean[i + 2] === '=' ? 0 : chars.indexOf(clean[i + 2]);
    const d = clean[i + 3] === '=' ? 0 : chars.indexOf(clean[i + 3]);

    const triple = (a << 18) | (b << 12) | (c << 6) | d;
    if (p < outLen) {
      bytes[p++] = (triple >> 16) & 0xff;
    }
    if (p < outLen) {
      bytes[p++] = (triple >> 8) & 0xff;
    }
    if (p < outLen) {
      bytes[p++] = triple & 0xff;
    }
  }

  return bytes;
}

function readAscii(bytes: Uint8Array, start: number, length: number): string {
  let out = '';
  const end = Math.min(bytes.length, start + length);
  for (let i = start; i < end; i += 1) {
    const code = bytes[i];
    if (code === 0) {
      break;
    }
    out += String.fromCharCode(code);
  }
  return out;
}

function decodeTextFrame(bytes: Uint8Array, start: number, length: number): string {
  if (length <= 1 || start >= bytes.length) {
    return '';
  }
  const encoding = bytes[start];
  const payloadStart = start + 1;
  const payloadEnd = Math.min(bytes.length, start + length);

  // UTF-16 with BOM or UTF-16BE
  if (encoding === 1 || encoding === 2) {
    let offset = payloadStart;
    let littleEndian = false;
    if (encoding === 1 && payloadEnd - payloadStart >= 2) {
      if (bytes[offset] === 0xff && bytes[offset + 1] === 0xfe) {
        littleEndian = true;
        offset += 2;
      } else if (bytes[offset] === 0xfe && bytes[offset + 1] === 0xff) {
        littleEndian = false;
        offset += 2;
      }
    }
    let out = '';
    for (let i = offset; i + 1 < payloadEnd; i += 2) {
      const code = littleEndian ? bytes[i] | (bytes[i + 1] << 8) : (bytes[i] << 8) | bytes[i + 1];
      if (code === 0) {
        break;
      }
      out += String.fromCharCode(code);
    }
    return out.trim();
  }

  // ISO-8859-1 or UTF-8 (basic ASCII/UTF-8 decoding)
  let out = '';
  for (let i = payloadStart; i < payloadEnd; i += 1) {
    const c = bytes[i];
    if (c === 0) {
      break;
    }
    out += String.fromCharCode(c);
  }
  return out.trim();
}

export function parseId3v2FromBase64(base64Header: string): ParsedAudioTags {
  const tags: ParsedAudioTags = {};
  if (!base64Header) {
    return tags;
  }

  const bytes = decodeBase64ToBytes(base64Header);
  if (bytes.length < 10) {
    return tags;
  }

  // Check "ID3" header
  if (bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) {
    return tags;
  }

  const majorVersion = bytes[3];
  if (majorVersion < 3 || majorVersion > 4) {
    return tags;
  }

  const tagSize =
    ((bytes[6] & 0x7f) << 21) |
    ((bytes[7] & 0x7f) << 14) |
    ((bytes[8] & 0x7f) << 7) |
    (bytes[9] & 0x7f);

  const limit = Math.min(bytes.length, 10 + tagSize);
  let offset = 10;

  // Skip extended header if present (bit 6 of flags)
  if ((bytes[5] & 0x40) !== 0 && offset + 4 <= limit) {
    const extSize =
      majorVersion === 4
        ? ((bytes[offset] & 0x7f) << 21) |
          ((bytes[offset + 1] & 0x7f) << 14) |
          ((bytes[offset + 2] & 0x7f) << 7) |
          (bytes[offset + 3] & 0x7f)
        : (bytes[offset] << 24) |
          (bytes[offset + 1] << 16) |
          (bytes[offset + 2] << 8) |
          bytes[offset + 3];
    offset += Math.max(4, extSize);
  }

  while (offset + 10 <= limit) {
    const frameId = readAscii(bytes, offset, 4);
    if (!frameId || frameId.trim().length < 4) {
      break;
    }

    const frameSize =
      majorVersion === 4
        ? ((bytes[offset + 4] & 0x7f) << 21) |
          ((bytes[offset + 5] & 0x7f) << 14) |
          ((bytes[offset + 6] & 0x7f) << 7) |
          (bytes[offset + 7] & 0x7f)
        : (bytes[offset + 4] << 24) |
          (bytes[offset + 5] << 16) |
          (bytes[offset + 6] << 8) |
          bytes[offset + 7];

    if (frameSize <= 0 || offset + 10 + frameSize > bytes.length) {
      break;
    }

    const bodyStart = offset + 10;
    if (frameId === 'TIT2') {
      tags.title = decodeTextFrame(bytes, bodyStart, frameSize) || undefined;
    } else if (frameId === 'TPE1') {
      tags.artist = decodeTextFrame(bytes, bodyStart, frameSize) || undefined;
    } else if (frameId === 'TALB') {
      tags.album = decodeTextFrame(bytes, bodyStart, frameSize) || undefined;
    } else if (frameId === 'TCON') {
      tags.genre = decodeTextFrame(bytes, bodyStart, frameSize) || undefined;
    }

    offset += 10 + frameSize;
    if (tags.title && tags.artist && tags.album) {
      break;
    }
  }

  return tags;
}

export function inferMetadataFromFilename(fileName: string, folderName: string): ParsedAudioTags {
  const cleanName = fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const dashParts = cleanName.split(' - ');
  if (dashParts.length >= 2) {
    return {
      artist: dashParts[0].trim() || 'Unknown Artist',
      title: dashParts.slice(1).join(' - ').trim() || cleanName,
      album: folderName || 'Local Library',
    };
  }

  return {
    title: cleanName || 'Untitled Track',
    artist: 'Unknown Artist',
    album: folderName || 'Local Library',
  };
}
