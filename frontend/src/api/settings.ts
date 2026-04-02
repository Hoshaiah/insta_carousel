import client from './client'
import type { AppSettingsResponse } from '../types'

export async function getAppSettings(): Promise<AppSettingsResponse> {
  const { data } = await client.get('/app_settings')
  return data
}

export async function updateAppSettings(setting: Record<string, unknown>): Promise<{ message: string }> {
  const { data } = await client.patch('/app_settings', { app_setting: setting })
  return data
}
