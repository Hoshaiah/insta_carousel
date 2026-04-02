import { NavLink, useNavigate } from 'react-router-dom'
import { useAccounts } from '../contexts/AccountContext'
import type { InstagramAccount } from '../types'

const navItems = [
  { to: '/', label: 'Calendar', icon: CalendarIcon },
  { to: '/posts', label: 'Posts', icon: PostsIcon },
  { to: '/grid', label: 'Grid Preview', icon: GridIcon },
  { to: '/analytics', label: 'Analytics', icon: AnalyticsIcon },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
]

export default function Sidebar() {
  const { groups, ungrouped, selectedAccountId, selectAccount } = useAccounts()
  const navigate = useNavigate()

  const allAccounts = [...groups.flatMap((g) => g.accounts), ...ungrouped]

  return (
    <aside className="w-60 flex-shrink-0 bg-zinc-950 border-r border-zinc-800/60 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-zinc-800/60">
        <h1 className="font-display text-lg font-bold text-zinc-100 tracking-tight">InstaCarousel</h1>
        <p className="text-[11px] text-zinc-600 mt-0.5">Multi-account manager</p>
      </div>

      {/* Account Switcher */}
      <div className="px-3 py-3 border-b border-zinc-800/60 flex-shrink-0 overflow-y-auto max-h-[40vh]">
        <button
          onClick={() => selectAccount(null)}
          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
            selectedAccountId === null
              ? 'bg-orange-500/10 text-orange-400'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
          }`}
        >
          All Accounts
        </button>

        {groups.map((group) => (
          <div key={group.id} className="mt-2">
            <p className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5" style={{ backgroundColor: group.color }} />
              {group.name}
            </p>
            {group.accounts.map((account) => (
              <AccountItem
                key={account.id}
                account={account}
                selected={selectedAccountId === account.id}
                onSelect={() => selectAccount(account.id)}
              />
            ))}
          </div>
        ))}

        {ungrouped.length > 0 && groups.length > 0 && (
          <p className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600 mb-1 mt-2">
            Ungrouped
          </p>
        )}
        {ungrouped.map((account) => (
          <AccountItem
            key={account.id}
            account={account}
            selected={selectedAccountId === account.id}
            onSelect={() => selectAccount(account.id)}
          />
        ))}

        <button
          onClick={() => navigate('/connect')}
          className="w-full mt-2 px-2.5 py-1.5 rounded-lg text-sm text-zinc-500 hover:text-orange-400 hover:bg-zinc-800/50 transition-colors flex items-center gap-2"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Connect Account
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-zinc-800/80 text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/40'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Account count */}
      {allAccounts.length > 0 && (
        <div className="px-5 py-3 border-t border-zinc-800/60">
          <p className="text-[11px] text-zinc-600">
            {allAccounts.length} account{allAccounts.length !== 1 ? 's' : ''} connected
          </p>
        </div>
      )}
    </aside>
  )
}

function AccountItem({
  account,
  selected,
  onSelect,
}: {
  account: InstagramAccount
  selected: boolean
  onSelect: () => void
}) {
  const statusDot =
    account.connection_status === 'connected'
      ? 'bg-emerald-500'
      : account.connection_status === 'expired'
        ? 'bg-red-500'
        : 'bg-zinc-600'

  return (
    <button
      onClick={onSelect}
      className={`w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm transition-colors ${
        selected
          ? 'bg-orange-500/10 text-orange-400'
          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
      }`}
    >
      {account.profile_picture_url ? (
        <img
          src={account.profile_picture_url}
          alt={account.username}
          className="w-5 h-5 rounded-full object-cover"
        />
      ) : (
        <span className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-500">
          {account.username[0]?.toUpperCase()}
        </span>
      )}
      <span className="truncate flex-1">@{account.username}</span>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusDot}`} />
    </button>
  )
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
    </svg>
  )
}

function PostsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 0 1 0 3.75H5.625a1.875 1.875 0 0 1 0-3.75Z" />
    </svg>
  )
}

function GridIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
    </svg>
  )
}

function AnalyticsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
    </svg>
  )
}

function SettingsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
  )
}
