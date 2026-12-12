import { describe, expect, it } from '@jest/globals';
import {
  formatDuration,
  formatFileSize,
  getFileExtension,
  getGradientForSeed,
} from '../src/utils/formatters';
import { inferMetadataFromFilename } from '../src/utils/id3Parser';

describe('SonicWave utilities', () => {
  it('formats track durations accurately', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(3661)).toBe('1:01:01');
  });

  it('formats file sizes cleanly', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(2048)).toBe('2.0 KB');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.00 MB');
  });

  it('extracts file extensions and deterministic gradients', () => {
    expect(getFileExtension('file:///Music/Demo.FLAC')).toBe('flac');
    const first = getGradientForSeed('Midnight City');
    const second = getGradientForSeed('Midnight City');
    expect(first).toEqual(second);
  });

  it('infers artist and title from filename', () => {
    const parsed = inferMetadataFromFilename(
      'Daft Punk - Instant Crush.mp3',
      'Favorites',
    );
    expect(parsed.artist).toBe('Daft Punk');
    expect(parsed.title).toBe('Instant Crush');
    expect(parsed.album).toBe('Favorites');
  });
});
