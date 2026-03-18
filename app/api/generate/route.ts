import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { extractVideoId, getVideoTranscript, getVideoTitle } from '@/lib/youtube'
import { generateContent } from '@/lib/ai'

export async function POST(req: Request) {
  try {
    const { videoUrl, platforms } = await req.json()
    
    // Check user authentication
    const cookieStore = cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
        },
      }
    )
    
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    // Check user credits
    const { data: profile } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', user.id)
      .single()
    
    if (!profile || profile.credits < platforms.length) {
      return NextResponse.json({ error: 'Insufficient credits' }, { status: 400 })
    }
    
    // Extract video ID and get transcript
    const videoId = extractVideoId(videoUrl)
    if (!videoId) {
      return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 })
    }
    
    const [transcript, title] = await Promise.all([
      getVideoTranscript(videoId),
      getVideoTitle(videoId)
    ])
    
    // Save video to database
    const { data: video } = await supabase
      .from('videos')
      .insert({
        user_id: user.id,
        youtube_url: videoUrl,
        youtube_id: videoId,
        title,
        transcript
      })
      .select()
      .single()
    
    // Generate content for each platform
    const contentPromises = platforms.map(async (platform: string) => {
      const content = await generateContent(transcript, platform)
      
      await supabase
        .from('generated_content')
        .insert({
          video_id: video.id,
          platform,
          content,
          word_count: content.split(' ').length
        })
      
      return { platform, content }
    })
    
    const contents = await Promise.all(contentPromises)
    
    // Deduct credits
    await supabase
      .from('profiles')
      .update({ credits: profile.credits - platforms.length })
      .eq('id', user.id)
    
    // Log credit usage
    await supabase
      .from('credit_usage')
      .insert({
        user_id: user.id,
        video_id: video.id,
        credits_used: platforms.length
      })
    
    return NextResponse.json({ 
      success: true, 
      content: contents.reduce((acc, { platform, content }) => {
        acc[platform] = content
        return acc
      }, {} as Record<string, string>)
    })
    
  } catch (error) {
    console.error('Generation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}