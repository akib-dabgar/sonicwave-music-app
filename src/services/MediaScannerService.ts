import {Platform} from 'react-native';
import * as RNFS from '@dr.pogodin/react-native-fs';
import {
  errorCodes,
  isErrorWithCode,
  keepLocalCopy,
  pick,
  types,
} from '@react-native-documents/picker';
import Share from 'react-native-share';
import type {AudioTrack, TrackSource} from '../types';
import {getFileExtension, getGradientForSeed} from '../utils/formatters';
import {inferMetadataFromFilename, parseId3v2FromBase64} from '../utils/id3Parser';

const SUPPORTED_AUDIO_EXTENSIONS = new Set([
  'mp3',
  'wav',
  'aac',
  'flac',
  'm4a',
  'ogg',
  'opus',
]);

const SKIPPED_DIRECTORY_NAMES = new Set([
  'Android',
  '.thumbnails',
  '.trash',
  '.Trash',
  'Notifications',
  'Alarms',
  'Ringtones',
  'WhatsApp Audio',
  'WhatsApp Voice Notes',
]);

const MAX_SCAN_DEPTH = 5;

function getImportedLibraryDirectory(): string {
  return `${RNFS.DocumentDirectoryPath}/SonicWaveLibrary`;
}

async function ensureImportedDirExists(): Promise<string> {
  const dir = getImportedLibraryDirectory();
  const exists = await RNFS.exists(dir);
  if (!exists) {
    await RNFS.mkdir(dir);
  }
  return dir;
}

function getScanRoots(): Array<{path: string; source: TrackSource}> {
  if (Platform.OS === 'android') {
    const ext = RNFS.ExternalStorageDirectoryPath;
    return [
      {path: `${ext}/Music`, source: 'device'},
      {path: `${ext}/Download`, source: 'device'},
      {path: `${ext}/Downloads`, source: 'device'},
      {path: `${ext}/Audio`, source: 'device'},
      {path: `${ext}/Podcasts`, source: 'device'},
      {path: `${ext}/Recordings`, source: 'device'},
      {path: `${ext}/Documents`, source: 'device'},
      {path: getImportedLibraryDirectory(), source: 'imported'},
    ];
  }

  return [
    {path: getImportedLibraryDirectory(), source: 'imported'},
    {path: RNFS.DocumentDirectoryPath, source: 'imported'},
  ];
}

function isAudioFileName(name: string): boolean {
  const ext = getFileExtension(name);
  return SUPPORTED_AUDIO_EXTENSIONS.has(ext);
}

function normalizeFileUrl(filePath: string): string {
  if (filePath.startsWith('file://') || filePath.startsWith('http')) {
    return filePath;
  }
  return `file://${filePath}`;
}

function stripFileScheme(urlOrPath: string): string {
  return urlOrPath.startsWith('file://') ? urlOrPath.slice(7) : urlOrPath;
}

function extractFolderMeta(filePath: string): {
  folderName: string;
  folderPath: string;
} {
  const clean = stripFileScheme(filePath);
  const lastSlash = clean.lastIndexOf('/');
  if (lastSlash <= 0) {
    return {folderName: 'Library', folderPath: '/'};
  }
  const folderPath = clean.slice(0, lastSlash);
  const prevSlash = folderPath.lastIndexOf('/');
  const folderName =
    prevSlash >= 0 ? folderPath.slice(prevSlash + 1) : folderPath;
  return {
    folderName: folderName || 'Library',
    folderPath,
  };
}

async function yieldToMainThread(): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, 0);
  });
}

async function buildTrackFromFile(
  filePath: string,
  fileName: string,
  size: number,
  mtime: number,
  source: TrackSource,
): Promise<AudioTrack> {
  const {folderName, folderPath} = extractFolderMeta(filePath);
  const ext = getFileExtension(fileName);
  const fallback = inferMetadataFromFilename(fileName, folderName);
  let parsedTitle = fallback.title;
  let parsedArtist = fallback.artist;
  let parsedAlbum = fallback.album;
  let parsedGenre: string | undefined;

  if (ext === 'mp3') {
    try {
      const headerBase64 = await RNFS.read(filePath, 16384, 0, 'base64');
      const tags = parseId3v2FromBase64(headerBase64);
      if (tags.title) {
        parsedTitle = tags.title;
      }
      if (tags.artist) {
        parsedArtist = tags.artist;
      }
      if (tags.album) {
        parsedAlbum = tags.album;
      }
      if (tags.genre) {
        parsedGenre = tags.genre;
      }
    } catch {
      // Fallback to filename/folder inference when header read fails
    }
  }

  const title = parsedTitle || fileName;
  const artist = parsedArtist || 'Unknown Artist';
  const album = parsedAlbum || folderName;
  const [dominantColor] = getGradientForSeed(`${album}-${artist}-${title}`);

  return {
    id: `${filePath}::${size}`,
    url: normalizeFileUrl(filePath),
    title,
    artist,
    album,
    genre: parsedGenre,
    duration: 0,
    folderName,
    folderPath,
    fileSize: size,
    dateAdded: mtime || Date.now(),
    mimeType: `audio/${ext}`,
    playCount: 0,
    dominantColor,
    source,
  };
}

async function walkDirectory(
  dirPath: string,
  source: TrackSource,
  depth: number,
  seenPaths: Set<string>,
  results: AudioTrack[],
): Promise<void> {
  if (depth > MAX_SCAN_DEPTH) {
    return;
  }
  try {
    const exists = await RNFS.exists(dirPath);
    if (!exists) {
      return;
    }
    const entries = await RNFS.readDir(dirPath);
    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      if (entry.isDirectory()) {
        if (
          !entry.name.startsWith('.') &&
          !SKIPPED_DIRECTORY_NAMES.has(entry.name)
        ) {
          await walkDirectory(
            entry.path,
            source,
            depth + 1,
            seenPaths,
            results,
          );
        }
      } else if (entry.isFile() && isAudioFileName(entry.name)) {
        if (!seenPaths.has(entry.path) && entry.size > 1024) {
          seenPaths.add(entry.path);
          const mtimeMs = entry.mtime ? new Date(entry.mtime).getTime() : Date.now();
          const track = await buildTrackFromFile(
            entry.path,
            entry.name,
            Number(entry.size) || 0,
            mtimeMs,
            source,
          );
          results.push(track);
        }
      }

      if (i % 15 === 0) {
        await yieldToMainThread();
      }
    }
  } catch {
    // Ignore inaccessible directories cleanly
  }
}

export const MediaScannerService = {
  async scanDeviceLibrary(existingTracks: AudioTrack[] = []): Promise<AudioTrack[]> {
    const existingByUrl = new Map<string, AudioTrack>();
    for (const track of existingTracks) {
      existingByUrl.set(track.url, track);
    }

    const roots = getScanRoots();
    const seenPaths = new Set<string>();
    const discovered: AudioTrack[] = [];

    for (const root of roots) {
      await walkDirectory(root.path, root.source, 0, seenPaths, discovered);
    }

    return discovered
      .map(track => {
        const previous = existingByUrl.get(track.url);
        if (!previous) {
          return track;
        }
        return {
          ...track,
          duration: previous.duration || track.duration,
          playCount: previous.playCount ?? 0,
          lastPlayedAt: previous.lastPlayedAt,
          artwork: previous.artwork ?? track.artwork,
          lyrics: previous.lyrics ?? track.lyrics,
        };
      })
      .sort((a, b) => b.dateAdded - a.dateAdded);
  },

  async importAudioFiles(): Promise<AudioTrack[]> {
    try {
      const pickedFiles = await pick({
        type: [types.audio],
        allowMultiSelection: true,
      });

      if (!pickedFiles || pickedFiles.length === 0) {
        return [];
      }

      const targetDir = await ensureImportedDirExists();
      const filesToCopy = pickedFiles.map(file => ({
        uri: file.uri,
        fileName:
          file.name ||
          `track_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.mp3`,
      }));

      const copiedResults = await keepLocalCopy({
        files: filesToCopy as [
          (typeof filesToCopy)[number],
          ...typeof filesToCopy,
        ],
        destination: 'documentDirectory',
      });

      const importedTracks: AudioTrack[] = [];

      for (let i = 0; i < copiedResults.length; i += 1) {
        const copyRes = copiedResults[i];
        if (copyRes.status !== 'success') {
          continue;
        }
        const sourcePath = stripFileScheme(copyRes.localUri);
        const fileName = filesToCopy[i].fileName;
        const destPath = `${targetDir}/${fileName}`;

        if (sourcePath !== destPath) {
          const alreadyExists = await RNFS.exists(destPath);
          if (alreadyExists) {
            await RNFS.unlink(destPath);
          }
          await RNFS.moveFile(sourcePath, destPath);
        }

        const stat = await RNFS.stat(destPath);
        const mtimeMs = stat.mtime ? new Date(stat.mtime).getTime() : Date.now();
        const track = await buildTrackFromFile(
          destPath,
          fileName,
          Number(stat.size) || 0,
          mtimeMs,
          'imported',
        );
        importedTracks.push(track);
      }

      return importedTracks;
    } catch (error) {
      if (
        isErrorWithCode(error) &&
        error.code === errorCodes.OPERATION_CANCELED
      ) {
        return [];
      }
      throw error;
    }
  },

  async deleteLocalFile(track: AudioTrack): Promise<boolean> {
    const rawPath = stripFileScheme(track.url);
    const exists = await RNFS.exists(rawPath);
    if (!exists) {
      return false;
    }
    await RNFS.unlink(rawPath);
    return true;
  },

  async shareAudioTrack(track: AudioTrack): Promise<void> {
    const fileUrl = normalizeFileUrl(track.url);
    await Share.open({
      title: `Share ${track.title}`,
      url: fileUrl,
      type: track.mimeType || 'audio/*',
    });
  },
};
