import client from './client'
import type { CalendarPost } from '../types'

export async function getCalendarPosts(params: {
  start: string
  end: string
  account_id?: number
}): Promise<{ posts: CalendarPost[] }> {
  const { data } = await client.get('/calendar', { params })
  return data
}
