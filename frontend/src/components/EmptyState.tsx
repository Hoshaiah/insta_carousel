interface EmptyStateProps {
  icon: React.ReactNode
  title: string
  description?: string
}

export default function EmptyState({ icon, title, description }: EmptyStateProps) {
  return (
    <div className="text-center py-12">
      <div className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-zinc-800/50 mb-3">
        {icon}
      </div>
      <p className="text-sm text-zinc-500">{title}</p>
      {description && <p className="text-xs text-zinc-600 mt-1">{description}</p>}
    </div>
  )
}
