import { getSubtitles } from 'youtube-captions-scraper'

export function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([^&]+)/,
    /(?:youtu\.be\/)([^?]+)/,
    /(?:youtube\.com\/embed\/)([^/]+)/
  ]
  
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

export async function getVideoTranscript(videoId: string): Promise<string> {
  try {
    const subtitles = await getSubtitles({
      videoID: videoId,
      lang: 'en'
    })
    return subtitles.map(s => s.text).join(' ')
  } catch (error) {
    throw new Error('Could not fetch transcript')
  }
}

export async function getVideoTitle(videoId: string): Promise<string> {
  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?url=http://www.youtube.com/watch?v=${videoId}&format=json`
    )
    const data = await response.json()
    return data.title
  } catch {
    return 'Untitled Video'
  }
}