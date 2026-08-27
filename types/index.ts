export interface Song {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  durationMs?: number;
  primaryGenreName?: string;
}

export interface BatchJobItem {
  id: string;
  song: SongInput;
  status: 'pending' | 'searching' | 'downloading' | 'packaging' | 'completed' | 'failed' | 'youtube_link';
  progress?: number;
  error?: string;
  source?: 'audius' | 'youtube';
  filename?: string;
  youtubeUrl?: string;
  savefromUrl?: string;
  youtubeTitle?: string;
  youtubeUploader?: string;
  youtubeDuration?: string;
}

export interface SongInput {
  name: string;
  artist: string;
  durationMs?: number;
}

export interface BatchDownloadResponse {
  jobId: string;
  status: 'started' | 'completed' | 'failed';
  totalSongs: number;
  items: BatchJobItem[];
  zipUrl?: string;
}

export interface ArtistSearchResponse {
  artistName: string;
  songs: Song[];
  total: number;
}
