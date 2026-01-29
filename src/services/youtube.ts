import { google, youtube_v3 } from 'googleapis';

const youtube = google.youtube({
  version: 'v3',
  auth: process.env.YOUTUBE_API_KEY,
});

// Interfaces
export interface VideoResult {
  id: string;
  title: string;
  description: string;
  thumbnailBase64: string;
  publishedAt: string;
  channelId: string;
  channelTitle: string;
}

export interface ChannelInfo {
  id: string;
  title: string;
  description: string;
  thumbnailBase64: string;
  customUrl: string;
  subscriberCount: string;
  videoCount: string;
  uploadsPlaylistId: string;
}

// Helper: convertir thumbnail a base64
export async function fetchThumbnailAsBase64(url: string): Promise<string> {
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString('base64');
  return `data:image/jpeg;base64,${base64}`;
}

// Buscar vídeo por query
export async function searchVideo(query: string): Promise<VideoResult | null> {
  const response = await youtube.search.list({
    part: ['snippet'],
    q: query,
    type: ['video'],
    maxResults: 1,
    order: 'relevance',
  });

  const item = response.data.items?.[0];
  if (!item || !item.id?.videoId || !item.snippet) return null;

  const thumbnailUrl = item.snippet.thumbnails?.high?.url || 
                       item.snippet.thumbnails?.default?.url || '';
  const thumbnailBase64 = thumbnailUrl ? await fetchThumbnailAsBase64(thumbnailUrl) : '';

  return {
    id: item.id.videoId,
    title: item.snippet.title || '',
    description: item.snippet.description || '',
    thumbnailBase64,
    publishedAt: item.snippet.publishedAt || '',
    channelId: item.snippet.channelId || '',
    channelTitle: item.snippet.channelTitle || '',
  };
}

// Listar vídeos de un canal (por channelId o por nombre/handle)
export async function listChannelVideos(
  channelIdentifier: string,
  maxResults: number = 10
): Promise<VideoResult[]> {
  // Validar que channelIdentifier no sea undefined o vacío
  if (!channelIdentifier) {
    return [];
  }
  
  // Primero, obtener el channelId si no es un ID
  let channelId = channelIdentifier;
  
  if (!channelIdentifier.startsWith('UC')) {
    const channel = await getChannelInfo(channelIdentifier);
    if (!channel) return [];
    channelId = channel.id;
  }

  const response = await youtube.search.list({
    part: ['snippet'],
    channelId,
    type: ['video'],
    order: 'date',
    maxResults,
  });

  const videos: VideoResult[] = [];
  
  for (const item of response.data.items || []) {
    if (!item.id?.videoId || !item.snippet) continue;
    
    const thumbnailUrl = item.snippet.thumbnails?.high?.url || 
                         item.snippet.thumbnails?.default?.url || '';
    const thumbnailBase64 = thumbnailUrl ? await fetchThumbnailAsBase64(thumbnailUrl) : '';

    videos.push({
      id: item.id.videoId,
      title: item.snippet.title || '',
      description: item.snippet.description || '',
      thumbnailBase64,
      publishedAt: item.snippet.publishedAt || '',
      channelId: item.snippet.channelId || '',
      channelTitle: item.snippet.channelTitle || '',
    });
  }

  return videos;
}

// Obtener información de un canal (por ID, handle o nombre)
export async function getChannelInfo(identifier: string): Promise<ChannelInfo | null> {
  let response: youtube_v3.Schema$ChannelListResponse;

  // Determinar cómo buscar
  if (identifier.startsWith('UC')) {
    // Es un channelId
    response = (await youtube.channels.list({
      part: ['snippet', 'statistics', 'contentDetails'],
      id: [identifier],
    })).data;
  } else if (identifier.startsWith('@')) {
    // Es un handle
    response = (await youtube.channels.list({
      part: ['snippet', 'statistics', 'contentDetails'],
      forHandle: identifier,
    })).data;
  } else {
    // Buscar por nombre
    const searchResponse = await youtube.search.list({
      part: ['snippet'],
      q: identifier,
      type: ['channel'],
      maxResults: 1,
    });
    
    const channelId = searchResponse.data.items?.[0]?.id?.channelId;
    if (!channelId) return null;

    response = (await youtube.channels.list({
      part: ['snippet', 'statistics', 'contentDetails'],
      id: [channelId],
    })).data;
  }

  const channel = response.items?.[0];
  if (!channel || !channel.snippet) return null;

  const thumbnailUrl = channel.snippet.thumbnails?.high?.url || 
                       channel.snippet.thumbnails?.default?.url || '';
  const thumbnailBase64 = thumbnailUrl ? await fetchThumbnailAsBase64(thumbnailUrl) : '';

  return {
    id: channel.id || '',
    title: channel.snippet.title || '',
    description: channel.snippet.description || '',
    thumbnailBase64,
    customUrl: channel.snippet.customUrl || '',
    subscriberCount: channel.statistics?.subscriberCount || '0',
    videoCount: channel.statistics?.videoCount || '0',
    uploadsPlaylistId: channel.contentDetails?.relatedPlaylists?.uploads || '',
  };
}
