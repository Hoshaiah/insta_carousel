import { useState, useEffect, useCallback } from 'react'
import { getGridPosts } from '../api/grid'
import { useAccounts } from '../contexts/AccountContext'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import type { GridPost } from '../types'

export default function GridPreviewPage() {
  const { selectedAccountId, accounts } = useAccounts()
  const [posts, setPosts] = useState<GridPost[]>([])
  const [accountUsername, setAccountUsername] = useState('')
  const [loading, setLoading] = useState(false)

  const accountId = selectedAccountId || accounts[0]?.id

  const fetchGrid = useCallback(async () => {
    if (!accountId) return
    setLoading(true)
    try {
      const data = await getGridPosts(accountId)
      setPosts(data.posts)
      setAccountUsername(data.account.username)
    } catch (err) {
      console.error('Failed to fetch grid', err)
    } finally {
      setLoading(false)
    }
  }, [accountId])

  useEffect(() => {
    fetchGrid()
  }, [fetchGrid])

  if (!accountId) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-extrabold text-zinc-50 tracking-tight animate-fade-in-up">Grid Preview</h1>
        <EmptyState
          icon={<svg className="w-5 h-5 text-zinc-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6Z" /></svg>}
          title="Select an account to preview its grid"
          description="Use the sidebar to select an Instagram account."
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="animate-fade-in-up">
        <h1 className="font-display text-2xl font-extrabold text-zinc-50 tracking-tight">Grid Preview</h1>
        {accountUsername && <p className="text-sm text-zinc-500 mt-1">@{accountUsername}</p>}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<svg className="w-5 h-5 text-zinc-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909" /></svg>}
          title="No published or scheduled posts"
          description="Publish or schedule posts to see them in the grid."
        />
      ) : (
        <div className="grid grid-cols-3 gap-1 max-w-lg animate-fade-in-up stagger-1">
          {posts.map((post) => (
            <div key={post.id} className="relative aspect-square group">
              {post.cover_image_url ? (
                <img
                  src={post.cover_image_url}
                  alt={post.title || ''}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                  <svg className="w-6 h-6 text-zinc-700" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909" /></svg>
                </div>
              )}

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
                <StatusBadge status={post.status} />
                {post.slide_count > 1 && (
                  <p className="text-[10px] text-white/70">{post.slide_count} slides</p>
                )}
              </div>

              {/* Carousel indicator */}
              {post.slide_count > 1 && (
                <div className="absolute top-1.5 right-1.5">
                  <svg className="w-4 h-4 text-white drop-shadow" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
