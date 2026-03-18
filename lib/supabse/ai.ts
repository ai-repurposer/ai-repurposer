import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const prompts = {
  twitter: (transcript: string) => `Based on this video transcript, create a viral Twitter thread (max 5 tweets). First tweet should be attention-grabbing, others provide value. Use relevant hashtags.
  
Transcript: ${transcript}`,

  linkedin: (transcript: string) => `Create a professional LinkedIn post from this video transcript. Include: attention-grabbing hook, valuable insights (3-4 bullet points), and a call to action. Add 3-5 relevant hashtags.
  
Transcript: ${transcript}`,

  instagram: (transcript: string) => `Create an engaging Instagram caption from this video. Include emojis, ask a question to encourage comments, and add a wall of 10-15 relevant hashtags.
  
Transcript: ${transcript}`,

  facebook: (transcript: string) => `Create a conversational Facebook post from this video. Make it engaging, ask for opinions, and keep it casual but valuable.
  
Transcript: ${transcript}`,

  email: (transcript: string) => `Create a newsletter email from this video. Include: compelling subject line, preview text, main content with value points, and a clear CTA.
  
Transcript: ${transcript}`,
}

export async function generateContent(transcript: string, platform: string) {
  try {
    const prompt = prompts[platform as keyof typeof prompts]?.(transcript)
    
    if (!prompt) {
      throw new Error(`Platform ${platform} not supported`)
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert social media content creator. Create engaging, platform-optimized content.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    })

    return response.choices[0].message.content
  } catch (error) {
    console.error('AI generation error:', error)
    throw new Error('Failed to generate content')
  }
}