import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { getPosts, getPost, updatePost, deletePost, schedulePost, unschedulePost, publishNow } from '../api/posts'
import { useAccounts } from '../contexts/AccountContext'
import { useFlash } from '../contexts/FlashContext'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'
import type { PostSummary, PostDetail } from '../types'

const statusTabs: { label: string; value: string | undefined }[] = [
  { label: 'All', value: undefined },
  { label: 'Draft', value: 'draft' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Published', value: 'published' },
  { label: 'Failed', value: 'failed' },
]

export default function PostsPage() {
  const navigate = useNavigate()
  const { selectedAccountId } = useAccounts()
  const { setFlash } = useFlash()
  const [posts, setPosts] = useState<PostSummary[]>([])
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined)
  const [loading, setLoading] = useState(true)
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null)

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    try {
      const params: { account_id?: number; status?: string } = {}
      if (selectedAccountId) params.account_id = selectedAccountId
      if (statusFilter) params.status = statusFilter
      const data = await getPosts(params)
      setPosts(data.posts)
    } catch {
      setFlash('alert', 'Failed to load posts.')
    } finally {
      setLoading(false)
    }
  }, [selectedAccountId, statusFilter, setFlash])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between animate-fade-in-up">
        <h1 className="font-display text-2xl font-extrabold text-zinc-50 tracking-tight">Posts</h1>
        <button
          onClick={() => navigate('/posts/new')}
          className="flex items-center gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-400 px-3.5 py-2 text-sm font-semibold text-zinc-950 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Post
        </button>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 border-b border-zinc-800 animate-fade-in-up stagger-1">
        {statusTabs.map((tab) => (
          <button
            key={tab.label}
            onClick={() => setStatusFilter(tab.value)}
            className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
              statusFilter === tab.value
                ? 'border-orange-500 text-orange-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<svg className="w-5 h-5 text-zinc-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>}
          title="No posts found"
          description="Import from a folder or create new content to get started."
        />
      ) : (
        <div className="space-y-2 animate-fade-in-up stagger-2">
          {posts.map((post) => (
            <PostRow key={post.id} post={post} onClick={() => setSelectedPostId(post.id)} />
          ))}
        </div>
      )}

      {selectedPostId && (
        <PostDetailPanel
          postId={selectedPostId}
          onClose={() => setSelectedPostId(null)}
          onUpdate={fetchPosts}
        />
      )}
    </div>
  )
}

function PostRow({ post, onClick }: { post: PostSummary; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left flex items-center gap-4 p-3 rounded-xl border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800/60 transition-colors"
    >
      {post.cover_image_url ? (
        <img src={post.cover_image_url} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
      ) : (
        <div className="w-12 h-12 rounded-lg bg-zinc-800 flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5a1.5 1.5 0 0 0 1.5-1.5V5.25a1.5 1.5 0 0 0-1.5-1.5H3.75a1.5 1.5 0 0 0-1.5 1.5v14.25c0 .828.672 1.5 1.5 1.5Z" /></svg>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-zinc-200 truncate">{post.title || 'Untitled'}</p>
          <StatusBadge status={post.status} />
        </div>
        <p className="text-xs text-zinc-500 mt-0.5">
          @{post.account_username} &middot; {post.slide_count} slide{post.slide_count !== 1 ? 's' : ''}
          {post.scheduled_at && <> &middot; {format(new Date(post.scheduled_at), 'MMM d, h:mma')}</>}
        </p>
      </div>
    </button>
  )
}

function PostDetailPanel({ postId, onClose, onUpdate }: { postId: number; onClose: () => void; onUpdate: () => void }) {
  const { setFlash } = useFlash()
  const [post, setPost] = useState<PostDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [scheduleDate, setScheduleDate] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editing, setEditing] = useState<'title' | 'caption' | 'hashtags' | null>(null)
  const [titleDraft, setTitleDraft] = useState('')
  const [captionDraft, setCaptionDraft] = useState('')
  const [hashtagsDraft, setHashtagsDraft] = useState('')
  const [currentSlide, setCurrentSlide] = useState(0)

  const fetchPost = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getPost(postId)
      setPost(data.post)
      setTitleDraft(data.post.title || '')
      setCaptionDraft(data.post.caption || '')
      setHashtagsDraft(data.post.hashtags || '')
    } catch {
      setFlash('alert', 'Failed to load post.')
    } finally {
      setLoading(false)
    }
  }, [postId, setFlash])

  useEffect(() => {
    fetchPost()
  }, [fetchPost])

  const handleSchedule = async () => {
    if (!scheduleDate) return
    try {
      await schedulePost(postId, scheduleDate)
      setFlash('notice', 'Post scheduled.')
      fetchPost()
      onUpdate()
    } catch {
      setFlash('alert', 'Failed to schedule post.')
    }
  }

  const handleUnschedule = async () => {
    try {
      await unschedulePost(postId)
      setFlash('notice', 'Post returned to draft.')
      fetchPost()
      onUpdate()
    } catch {
      setFlash('alert', 'Failed to unschedule.')
    }
  }

  const handlePublish = async () => {
    try {
      await publishNow(postId)
      setFlash('notice', 'Post queued for publishing.')
      fetchPost()
      onUpdate()
    } catch {
      setFlash('alert', 'Failed to publish.')
    }
  }

  const handleDelete = async () => {
    try {
      await deletePost(postId)
      setFlash('notice', 'Post deleted.')
      onClose()
      onUpdate()
    } catch {
      setFlash('alert', 'Failed to delete post.')
    }
  }

  const handleSave = async (field: 'title' | 'caption' | 'hashtags') => {
    const values = { title: titleDraft, caption: captionDraft, hashtags: hashtagsDraft }
    try {
      await updatePost(postId, { [field]: values[field] })
      setFlash('notice', `${field.charAt(0).toUpperCase() + field.slice(1)} updated.`)
      setEditing(null)
      fetchPost()
    } catch {
      setFlash('alert', `Failed to update ${field}.`)
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-lg bg-zinc-950 border-l border-zinc-800 shadow-2xl overflow-y-auto animate-slide-in-from-right">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-lg font-bold text-zinc-100">Post Detail</h2>
            <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
            </button>
          </div>

          {loading || !post ? (
            <LoadingSpinner />
          ) : (
            <div className="space-y-6">
              {/* Carousel preview */}
              {post.slides.length > 0 && (
                <div>
                  <div className="relative rounded-xl overflow-hidden bg-zinc-900 aspect-square">
                    {post.slides[currentSlide]?.image_url ? (
                      <img
                        src={post.slides[currentSlide].image_url!}
                        alt={post.slides[currentSlide].filename || ''}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-600">No image</div>
                    )}
                    {post.slides.length > 1 && (
                      <>
                        <button
                          onClick={() => setCurrentSlide((prev) => Math.max(0, prev - 1))}
                          disabled={currentSlide === 0}
                          className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white disabled:opacity-30"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                        </button>
                        <button
                          onClick={() => setCurrentSlide((prev) => Math.min(post.slides.length - 1, prev + 1))}
                          disabled={currentSlide === post.slides.length - 1}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white disabled:opacity-30"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg>
                        </button>
                        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                          {post.slides.map((_, i) => (
                            <button
                              key={i}
                              onClick={() => setCurrentSlide(i)}
                              className={`w-1.5 h-1.5 rounded-full transition-colors ${i === currentSlide ? 'bg-white' : 'bg-white/40'}`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-zinc-600 mt-1.5 text-center">
                    Slide {currentSlide + 1} of {post.slides.length}
                  </p>
                </div>
              )}

              {/* Title & status */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    {editing === 'title' ? null : (
                      <>
                        <h3 className="text-base font-semibold text-zinc-100">{post.title || 'Untitled'}</h3>
                        <StatusBadge status={post.status} />
                      </>
                    )}
                  </div>
                  {editing !== 'title' && (
                    <button onClick={() => setEditing('title')} className="text-xs text-orange-400 hover:text-orange-300">Edit</button>
                  )}
                </div>
                {editing === 'title' ? (
                  <div>
                    <input
                      type="text"
                      value={titleDraft}
                      onChange={(e) => setTitleDraft(e.target.value)}
                      className="block w-full rounded-lg border border-zinc-700 bg-zinc-800/50 text-zinc-100 text-sm p-2.5"
                    />
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => handleSave('title')} className="rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-zinc-950">Save</button>
                      <button onClick={() => setEditing(null)} className="text-xs text-zinc-500 hover:text-zinc-300">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500">@{post.account_username}</p>
                )}
              </div>

              {/* Caption */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[13px] font-medium text-zinc-400">Caption</label>
                  {editing !== 'caption' && (
                    <button onClick={() => setEditing('caption')} className="text-xs text-orange-400 hover:text-orange-300">Edit</button>
                  )}
                </div>
                {editing === 'caption' ? (
                  <div>
                    <textarea
                      value={captionDraft}
                      onChange={(e) => setCaptionDraft(e.target.value)}
                      rows={4}
                      className="block w-full rounded-lg border border-zinc-700 bg-zinc-800/50 text-zinc-100 text-sm p-2.5"
                    />
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => handleSave('caption')} className="rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-zinc-950">Save</button>
                      <button onClick={() => setEditing(null)} className="text-xs text-zinc-500 hover:text-zinc-300">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-zinc-300 whitespace-pre-wrap">{post.caption || 'No caption'}</p>
                )}
              </div>

              {/* Hashtags */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[13px] font-medium text-zinc-400">Hashtags</label>
                  {editing !== 'hashtags' && (
                    <button onClick={() => setEditing('hashtags')} className="text-xs text-orange-400 hover:text-orange-300">Edit</button>
                  )}
                </div>
                {editing === 'hashtags' ? (
                  <div>
                    <textarea
                      value={hashtagsDraft}
                      onChange={(e) => setHashtagsDraft(e.target.value)}
                      rows={2}
                      className="block w-full rounded-lg border border-zinc-700 bg-zinc-800/50 text-zinc-100 text-sm p-2.5"
                    />
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => handleSave('hashtags')} className="rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-zinc-950">Save</button>
                      <button onClick={() => setEditing(null)} className="text-xs text-zinc-500 hover:text-zinc-300">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-sky-400/80">{post.hashtags || 'No hashtags'}</p>
                )}
                {post.scheduled_at && (
                  <p className="text-xs text-zinc-500 mt-2">
                    Scheduled: {format(new Date(post.scheduled_at), 'MMM d, yyyy · h:mm a')}
                  </p>
                )}
              </div>

              {/* Metrics */}
              {post.metrics && (
                <div>
                  <label className="text-[13px] font-medium text-zinc-400 block mb-2">Metrics</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(post.metrics).filter(([k]) => k !== 'fetched_at').map(([key, val]) => (
                      <div key={key} className="rounded-lg bg-zinc-800/50 p-2 text-center">
                        <p className="text-lg font-bold text-zinc-100 font-mono-data">{(val as number).toLocaleString()}</p>
                        <p className="text-[10px] text-zinc-500 uppercase">{key}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="space-y-3 pt-2">
                {(post.status === 'draft' || post.status === 'failed') && (
                  <div>
                    <label className="text-[13px] font-medium text-zinc-400 block mb-1.5">Schedule</label>
                    <div className="flex gap-2">
                      <input
                        type="datetime-local"
                        value={scheduleDate}
                        onChange={(e) => setScheduleDate(e.target.value)}
                        className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800/50 text-zinc-100 text-sm p-2"
                      />
                      <button onClick={handleSchedule} className="rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-zinc-950">Schedule</button>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  {post.status === 'scheduled' && (
                    <button onClick={handleUnschedule} className="flex-1 rounded-lg border border-zinc-700 px-3 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors">
                      Unschedule
                    </button>
                  )}
                  {(post.status === 'draft' || post.status === 'scheduled') && (
                    <button onClick={handlePublish} className="flex-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-sm font-semibold text-white transition-colors">
                      Publish Now
                    </button>
                  )}
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="rounded-lg border border-red-500/30 px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Activity logs */}
              {post.logs.length > 0 && (
                <div>
                  <label className="text-[13px] font-medium text-zinc-400 block mb-2">Activity</label>
                  <div className="space-y-1.5">
                    {post.logs.map((log) => (
                      <div key={log.id} className="flex gap-2 text-xs">
                        <span className="text-zinc-600 font-mono-data flex-shrink-0">
                          {format(new Date(log.created_at), 'MMM d HH:mm')}
                        </span>
                        <span className="text-zinc-400">{log.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Post"
        message="This will permanently delete this post and all its slides. This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}
