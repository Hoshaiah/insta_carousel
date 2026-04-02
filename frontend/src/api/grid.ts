import client from './client'
import type { GridPost } from '../types'

export async function getGridPosts(accountId: number): Promise<{
  account: { id: number; username: string }
  posts: GridPost[]
}> {
  const { data } = await client.get(`/grid/${accountId}`)
  return data
}
