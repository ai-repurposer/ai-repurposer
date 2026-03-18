export interface User {
  id: string
  email: string
  full_name?: string
  credits: number
  subscription_tier: 'free' | 'starter' | 'pro'
  subscription_id?: string
  created_at: string
}

export interface Video {
  id: string
  user_id: string
  youtube_url: string
  youtube_id: string
  title: string
  transcript: string
  created_at: string
}

export interface GeneratedContent {
  id: string
  video_id: string
  platform: string
  content: string
  word_count: number
  created_at: string
}

export interface Platform {
  id: string
  name: string
  icon: string
  color: string
  credits: number
}

export interface PricingPlan {
  id: string
  name: string
  price: number
  credits: number
  features: string[]
  popular?: boolean
}