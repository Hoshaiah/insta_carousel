import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="text-center py-20 animate-fade-in">
      <h1 className="font-display text-6xl font-extrabold text-zinc-700">404</h1>
      <p className="mt-4 text-sm text-zinc-500">Page not found</p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-400 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-lg shadow-orange-500/20 transition-all duration-200"
      >
        Back to Calendar
      </Link>
    </div>
  )
}
