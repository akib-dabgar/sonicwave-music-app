export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return '0:00';
  }
  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) {
    return 'Unknown';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function formatDate(timestamp?: number): string {
  if (!timestamp) {
    return 'Unknown';
  }
  try {
    return new Date(timestamp).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return 'Unknown';
  }
}

export function getFileExtension(pathOrUrl: string): string {
  const clean = pathOrUrl.split('?')[0] ?? pathOrUrl;
  const dotIdx = clean.lastIndexOf('.');
  if (dotIdx === -1) {
    return 'audio';
  }
  return clean.slice(dotIdx + 1).toLowerCase();
}

export function stripFileExtension(fileName: string): string {
  const dotIdx = fileName.lastIndexOf('.');
  return dotIdx > 0 ? fileName.slice(0, dotIdx) : fileName;
}

const ARTWORK_GRADIENTS: Array<[string, string]> = [
  ['#FF3366', '#6B21A8'],
  ['#3B82F6', '#0F172A'],
  ['#10B981', '#065F46'],
  ['#F59E0B', '#9A3412'],
  ['#8B5CF6', '#312E81'],
  ['#EC4899', '#831843'],
  ['#06B6D4', '#164E63'],
  ['#EF4444', '#7F1D1D'],
];

export function getGradientForSeed(seed: string): [string, string] {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 2147483647;
  }
  const index = Math.abs(hash) % ARTWORK_GRADIENTS.length;
  return ARTWORK_GRADIENTS[index];
}
