import client from './client'
import type { InstagramAccount, AccountGroup } from '../types'

export async function getAccounts(): Promise<{
  groups: (AccountGroup & { accounts: InstagramAccount[] })[]
  ungrouped: InstagramAccount[]
}> {
  const { data } = await client.get('/instagram_accounts')
  return data
}

export async function deleteAccount(id: number): Promise<void> {
  await client.delete(`/instagram_accounts/${id}`)
}

export async function disconnectAccount(id: number): Promise<{ account: InstagramAccount }> {
  const { data } = await client.post(`/instagram_accounts/${id}/disconnect`)
  return data
}

export async function getOauthUrl(): Promise<{ url: string }> {
  const { data } = await client.get('/instagram_accounts/oauth_url')
  return data
}

export async function connectWithCode(code: string): Promise<{ accounts: InstagramAccount[] }> {
  const { data } = await client.post('/instagram_accounts/connect', { code })
  return data
}

export async function updateAccount(id: number, attrs: Partial<InstagramAccount>): Promise<{ account: InstagramAccount }> {
  const { data } = await client.patch(`/instagram_accounts/${id}`, { instagram_account: attrs })
  return data
}

export async function getAccountGroups(): Promise<{ groups: AccountGroup[] }> {
  const { data } = await client.get('/account_groups')
  return data
}

export async function createAccountGroup(attrs: Partial<AccountGroup>): Promise<{ group: AccountGroup }> {
  const { data } = await client.post('/account_groups', { account_group: attrs })
  return data
}

export async function deleteAccountGroup(id: number): Promise<void> {
  await client.delete(`/account_groups/${id}`)
}
