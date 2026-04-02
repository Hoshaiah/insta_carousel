import client from './client'
import type { AnalyticsData, MetricHistory } from '../types'

export async function getAnalytics(accountId: number): Promise<AnalyticsData> {
  const { data } = await client.get('/analytics', { params: { account_id: accountId } })
  return data
}

export async function getPostMetricHistory(postId: number): Promise<{ post_id: number; history: MetricHistory[] }> {
  const { data } = await client.get(`/analytics/${postId}`)
  return data
}
