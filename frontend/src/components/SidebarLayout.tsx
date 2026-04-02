import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { useFlash } from '../contexts/FlashContext'

export default function SidebarLayout() {
  const { flash, clearFlash } = useFlash()

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100 grain">
      <Sidebar />
      <main className="flex-1 min-w-0">
        {flash && (
          <div
            className={`px-6 py-3 text-sm font-medium animate-fade-in ${
              flash.type === 'notice'
                ? 'bg-emerald-500/10 text-emerald-400 border-b border-emerald-500/20'
                : 'bg-red-500/10 text-red-400 border-b border-red-500/20'
            }`}
          >
            <div className="flex items-center justify-between max-w-6xl">
              <span>{flash.message}</span>
              <button onClick={clearFlash} className="text-current opacity-60 hover:opacity-100">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}
        <div className="p-6 lg:p-8 max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
