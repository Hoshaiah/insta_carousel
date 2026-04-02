import type { ConnectionStatus } from '../types'

const dotColors: Record<ConnectionStatus, string> = {
  connected: 'bg-emerald-500',
  expired: 'bg-red-500',
  disconnected: 'bg-zinc-600',
}

const labels: Record<ConnectionStatus, string> = {
  connected: 'Connected',
  expired: 'Expired',
  disconnected: 'Disconnected',
}

export default function ConnectionBadge({ status }: { status: ConnectionStatus }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="relative flex h-1.5 w-1.5">
        {status === 'connected' && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-50" />
        )}
        <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${dotColors[status]}`} />
      </span>
      <span className="text-[11px] font-medium text-zinc-400">{labels[status]}</span>
    </div>
  )
}
