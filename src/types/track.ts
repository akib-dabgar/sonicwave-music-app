export type TrackSource = 'device' | 'imported';

export interface AudioTrack {
  id: string;
  url: string;
  title: string;
  artist: string;
  album: string;
  genre?: string;
  duration: number;
  artwork?: string;
  folderName: string;
  folderPath: string;
  fileSize?: number;
  dateAdded: number;
  mimeType?: string;
  playCount: number;
  lastPlayedAt?: number;
  lyrics?: string;
  dominantColor?: string;
  source: TrackSource;
}

export interface AlbumGroup {
  id: string;
  name: string;
  artist: string;
  artwork?: string;
  trackCount: number;
  totalDuration: number;
  trackIds: string[];
}

export interface ArtistGroup {
  id: string;
  name: string;
  artwork?: string;
  trackCount: number;
  albumCount: number;
  trackIds: string[];
}

export interface FolderGroup {
  id: string;
  name: string;
  path: string;
  trackCount: number;
  trackIds: string[];
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
  isSmart?: boolean;
}
