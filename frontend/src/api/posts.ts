import client from './client'
import type { PostSummary, PostDetail, Slide } from '../types'

export async function getPosts(params?: { account_id?: number; status?: string }): Promise<{ posts: PostSummary[] }> {
  const { data } = await client.get('/posts', { params })
  return data
}

export async function getPost(id: number): Promise<{ post: PostDetail }> {
  const { data } = await client.get(`/posts/${id}`)
  return data
}

export async function updatePost(id: number, attrs: { title?: string; caption?: string; hashtags?: string }): Promise<{ post: PostSummary }> {
  const { data } = await client.patch(`/posts/${id}`, { post: attrs })
  return data
}

export async function deletePost(id: number): Promise<void> {
  await client.delete(`/posts/${id}`)
}

export async function schedulePost(id: number, scheduledAt: string): Promise<{ message: string }> {
  const { data } = await client.post(`/posts/${id}/schedule`, { scheduled_at: scheduledAt })
  return data
}

export async function unschedulePost(id: number): Promise<{ message: string }> {
  const { data } = await client.post(`/posts/${id}/unschedule`)
  return data
}

export async function publishNow(id: number): Promise<{ message: string }> {
  const { data } = await client.post(`/posts/${id}/publish_now`)
  return data
}

export async function createPost(attrs: {
  instagram_account_id: number
  title?: string
  caption?: string
  hashtags?: string
  scheduled_at?: string
}): Promise<{ post: PostSummary }> {
  const { data } = await client.post('/posts', { post: attrs })
  return data
}

export async function uploadSlide(postId: number, file: File): Promise<{ slide: Slide }> {
  const form = new FormData()
  form.append('image', file)
  const { data } = await client.post(`/posts/${postId}/slides`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function deleteSlide(postId: number, slideId: number): Promise<void> {
  await client.delete(`/posts/${postId}/slides/${slideId}`)
}

export async function reorderSlides(postId: number, slideIds: number[]): Promise<{ slides: Slide[] }> {
  const { data } = await client.patch(`/posts/${postId}/slides/reorder`, { slide_ids: slideIds })
  return data
}
