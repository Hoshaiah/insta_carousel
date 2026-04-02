import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getAccounts } from '../api/accounts'
import type { InstagramAccount, AccountGroup } from '../types'

interface AccountContextValue {
  accounts: InstagramAccount[]
  groups: (AccountGroup & { accounts: InstagramAccount[] })[]
  ungrouped: InstagramAccount[]
  selectedAccountId: number | null
  selectedAccount: InstagramAccount | null
  selectAccount: (id: number | null) => void
  loading: boolean
  refetch: () => void
}

const AccountContext = createContext<AccountContextValue>({
  accounts: [],
  groups: [],
  ungrouped: [],
  selectedAccountId: null,
  selectedAccount: null,
  selectAccount: () => {},
  loading: true,
  refetch: () => {},
})

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [groups, setGroups] = useState<(AccountGroup & { accounts: InstagramAccount[] })[]>([])
  const [ungrouped, setUngrouped] = useState<InstagramAccount[]>([])
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchAccounts = useCallback(async () => {
    try {
      const data = await getAccounts()
      setGroups(data.groups)
      setUngrouped(data.ungrouped)
    } catch (err) {
      console.error('Failed to fetch accounts', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAccounts()
  }, [fetchAccounts])

  const accounts = [
    ...groups.flatMap((g) => g.accounts),
    ...ungrouped,
  ]

  const selectedAccount = selectedAccountId
    ? accounts.find((a) => a.id === selectedAccountId) ?? null
    : null

  return (
    <AccountContext.Provider
      value={{
        accounts,
        groups,
        ungrouped,
        selectedAccountId,
        selectedAccount,
        selectAccount: setSelectedAccountId,
        loading,
        refetch: fetchAccounts,
      }}
    >
      {children}
    </AccountContext.Provider>
  )
}

export function useAccounts() {
  return useContext(AccountContext)
}
