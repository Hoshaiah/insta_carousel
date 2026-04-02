import type { PostStatus } from '../types'

const colors: Record<PostStatus, string> = {
  draft: 'bg-zinc-500/10 text-zinc-400 ring-zinc-500/20',
  scheduled: 'bg-sky-500/10 text-sky-400 ring-sky-500/20',
  publishing: 'bg-amber-500/10 text-amber-400 ring-amber-500/20',
  published: 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20',
  failed: 'bg-red-500/10 text-red-400 ring-red-500/20',
}

export default function StatusBadge({ status }: { status: PostStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${colors[status] ?? 'bg-zinc-500/10 text-zinc-400 ring-zinc-500/20'}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}
