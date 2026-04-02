export type ConnectionStatus = 'connected' | 'expired' | 'disconnected'
export type PostStatus = 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed'

export interface InstagramAccount {
  id: number
  username: string
  ig_business_account_id: string
  display_name: string | null
  profile_picture_url: string | null
  connection_status: ConnectionStatus
  token_expires_at: string | null
  account_group_id: number | null
  position: number
  content_folder_name: string | null
  last_folder_scan_at: string | null
  post_count: number
}

export interface AccountGroup {
  id: number
  name: string
  color: string
  position: number
  accounts?: InstagramAccount[]
}

export interface PostSummary {
  id: number
  title: string | null
  status: PostStatus
  caption: string | null
  hashtags: string | null
  slide_count: number
  scheduled_at: string | null
  published_at: string | null
  instagram_account_id: number
  account_username: string
  cover_image_url: string | null
}

export interface Slide {
  id: number
  position: number
  filename: string | null
  description: string | null
  image_url: string | null
}

export interface PostLog {
  id: number
  action: string
  message: string
  error_details: string | null
  created_at: string
}

export interface PostMetrics {
  likes: number
  comments: number
  reach: number
  impressions: number
  saves: number
  shares: number
  fetched_at: string
}

export interface PostDetail {
  id: number
  title: string | null
  status: PostStatus
  caption: string | null
  hashtags: string | null
  scheduled_at: string | null
  published_at: string | null
  instagram_media_id: string | null
  instagram_account_id: number
  account_username: string
  created_at: string
  slides: Slide[]
  logs: PostLog[]
  metrics: PostMetrics | null
}

export interface AppSettingData {
  timezone: string
  auto_publish_enabled: boolean
  content_base_path: string | null
}

export interface Timezone {
  name: string
  display: string
}

export interface AppSettingsResponse {
  setting: AppSettingData
  timezones: Timezone[]
}

export interface CalendarPost {
  id: number
  title: string | null
  status: PostStatus
  scheduled_at: string | null
  published_at: string | null
  instagram_account_id: number
  account_username: string
  slide_count: number
  cover_image_url: string | null
}

export interface GridPost {
  id: number
  title: string | null
  status: PostStatus
  scheduled_at: string | null
  published_at: string | null
  slide_count: number
  cover_image_url: string | null
}

export interface AnalyticsData {
  metrics: {
    total_posts: number
    total_likes: number
    total_comments: number
    total_reach: number
    total_impressions: number
    total_saves: number
    total_shares: number
  }
  top_posts: {
    id: number
    title: string | null
    published_at: string | null
    likes: number
    comments: number
    reach: number
    impressions: number
    saves: number
    shares: number
  }[]
}

export interface MetricHistory {
  fetched_at: string
  likes: number
  comments: number
  reach: number
  impressions: number
  saves: number
  shares: number
}
