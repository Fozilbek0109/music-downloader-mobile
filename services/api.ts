import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Song, BatchJobItem, SongInput, BatchDownloadResponse, ArtistSearchResponse } from '../types';

const DEFAULT_API_URL = 'http://10.0.2.2:3000'; // emulator uchun. Fizik qurilma uchun 192.168.1.109:3000
let cachedBaseUrl: string | null = null;

export async function getApiBaseUrl(): Promise<string> {
  if (cachedBaseUrl) return cachedBaseUrl;
  try {
    const stored = await AsyncStorage.getItem('api_url');
    cachedBaseUrl = stored || DEFAULT_API_URL;
  } catch {
    cachedBaseUrl = DEFAULT_API_URL;
  }
  return cachedBaseUrl!;
}

export async function setApiBaseUrl(url: string) {
  cachedBaseUrl = url;
  await AsyncStorage.setItem('api_url', url);
  api.defaults.baseURL = url;
}

// AsyncStorage dan URL ni yuklab baseURL ni sozlash
getApiBaseUrl().then(url => { api.defaults.baseURL = url; });

const api = axios.create({
  baseURL: DEFAULT_API_URL,
  timeout: 120000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Har request oldidan eng yangi baseURL ni ishlat
api.interceptors.request.use(async (config) => {
  const url = await getApiBaseUrl();
  config.baseURL = url;
  return config;
});

export async function searchArtistSongs(artistName: string): Promise<ArtistSearchResponse> {
  const response = await api.get('/api/search', {
    params: { artist: artistName },
  });
  return response.data;
}

export async function startBatchDownload(
  artistName: string,
  songs: SongInput[],
  cookies?: string
): Promise<BatchDownloadResponse> {
  const response = await api.post('/api/batch-download', {
    artist: artistName,
    songs,
    cookies: cookies || '',
  });
  return response.data;
}

export async function getJobStatus(jobId: string): Promise<BatchDownloadResponse> {
  const response = await api.get(`/api/batch-download`, {
    params: { jobId },
  });
  return response.data;
}

export default api;
