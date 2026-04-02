import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccounts } from '../contexts/AccountContext'
import { useFlash } from '../contexts/FlashContext'
import { createPost, uploadSlide, deleteSlide } from '../api/posts'

interface StagedSlide {
  id: string
  file: File
  preview: string
  uploadedSlideId?: number
}

export default function CreatePostPage() {
  const navigate = useNavigate()
  const { accounts, selectedAccountId } = useAccounts()
  const { setFlash } = useFlash()

  const [accountId, setAccountId] = useState<number>(selectedAccountId ?? accounts[0]?.id ?? 0)
  const [title, setTitle] = useState('')
  const [caption, setCaption] = useState('')
  const [hashtags, setHashtags] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [slides, setSlides] = useState<StagedSlide[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [dragIdx, setDragIdx] = useState<number | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Sync accountId when accounts load
  if (accountId === 0 && accounts.length > 0) {
    setAccountId(selectedAccountId ?? accounts[0].id)
  }

  const addFiles = useCallback((files: FileList | File[]) => {
    const newSlides: StagedSlide[] = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .map((file) => ({
        id: crypto.randomUUID(),
        file,
        preview: URL.createObjectURL(file),
      }))
    setSlides((prev) => [...prev, ...newSlides])
  }, [])

  const removeSlide = useCallback((id: string) => {
    setSlides((prev) => {
      const slide = prev.find((s) => s.id === id)
      if (slide) URL.revokeObjectURL(slide.preview)
      return prev.filter((s) => s.id !== id)
    })
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files)
    },
    [addFiles],
  )

  const handleDragStart = (idx: number) => {
    setDragIdx(idx)
  }

  const handleDragOverSlide = (e: React.DragEvent, idx: number) => {
    e.preventDefault()
    if (dragIdx === null || dragIdx === idx) return
    setSlides((prev) => {
      const copy = [...prev]
      const [moved] = copy.splice(dragIdx, 1)
      copy.splice(idx, 0, moved)
      return copy
    })
    setDragIdx(idx)
  }

  const handleSubmit = async () => {
    if (!accountId) {
      setFlash('alert', 'Select an account.')
      return
    }
    if (slides.length === 0) {
      setFlash('alert', 'Add at least one image.')
      return
    }

    setSubmitting(true)
    try {
      const { post } = await createPost({
        instagram_account_id: accountId,
        title: title || undefined,
        caption: caption || undefined,
        hashtags: hashtags || undefined,
        scheduled_at: scheduledAt || undefined,
      })

      // Upload slides sequentially to preserve order
      for (const slide of slides) {
        await uploadSlide(post.id, slide.file)
      }

      setFlash('notice', scheduledAt ? 'Post created & scheduled.' : 'Draft created.')
      navigate('/posts')
    } catch {
      setFlash('alert', 'Failed to create post.')
    } finally {
      setSubmitting(false)
    }
  }

  const connectedAccounts = accounts.filter((a) => a.connection_status === 'connected')

  return (
    <div className="space-y-6 max-w-2xl animate-fade-in-up">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-zinc-50 tracking-tight">New Post</h1>
        <button
          onClick={() => navigate('/posts')}
          className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          Cancel
        </button>
      </div>

      {/* Account selector */}
      <div>
        <label className="block text-[13px] font-medium text-zinc-400 mb-1.5">Account</label>
        <select
          value={accountId}
          onChange={(e) => setAccountId(Number(e.target.value))}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 text-zinc-100 text-sm p-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500/50"
        >
          {connectedAccounts.map((a) => (
            <option key={a.id} value={a.id}>
              @{a.username}
            </option>
          ))}
        </select>
      </div>

      {/* Drop zone */}
      <div>
        <label className="block text-[13px] font-medium text-zinc-400 mb-1.5">
          Slides <span className="text-zinc-600">({slides.length})</span>
        </label>
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative rounded-xl border-2 border-dashed transition-colors cursor-pointer ${
            dragOver
              ? 'border-orange-500 bg-orange-500/5'
              : 'border-zinc-700 hover:border-zinc-600 bg-zinc-900/30'
          } ${slides.length === 0 ? 'py-12' : 'py-4'} px-4 text-center`}
        >
          {slides.length === 0 ? (
            <div className="space-y-2">
              <svg
                className="w-8 h-8 mx-auto text-zinc-600"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
                />
              </svg>
              <p className="text-sm text-zinc-500">
                Drop images here or <span className="text-orange-400">browse</span>
              </p>
              <p className="text-xs text-zinc-600">PNG, JPG, WEBP</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
              {slides.map((slide, idx) => (
                <div
                  key={slide.id}
                  draggable
                  onDragStart={() => handleDragStart(idx)}
                  onDragOver={(e) => handleDragOverSlide(e, idx)}
                  onDragEnd={() => setDragIdx(null)}
                  className={`relative group w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 cursor-grab active:cursor-grabbing ring-2 ${
                    dragIdx === idx ? 'ring-orange-500 opacity-60' : 'ring-transparent'
                  }`}
                >
                  <img src={slide.preview} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors" />
                  <span className="absolute top-0.5 left-1 text-[10px] font-bold text-white drop-shadow">
                    {idx + 1}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      removeSlide(slide.id)
                    }}
                    className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-20 h-20 rounded-lg border-2 border-dashed border-zinc-700 hover:border-zinc-600 flex items-center justify-center text-zinc-600 hover:text-zinc-400 transition-colors flex-shrink-0"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              </button>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files)
              e.target.value = ''
            }}
          />
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="block text-[13px] font-medium text-zinc-400 mb-1.5">Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give your post a name..."
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 text-zinc-100 text-sm p-2.5 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500/50"
        />
      </div>

      {/* Caption */}
      <div>
        <label className="block text-[13px] font-medium text-zinc-400 mb-1.5">Caption</label>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={4}
          placeholder="Write your caption..."
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 text-zinc-100 text-sm p-2.5 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500/50 resize-y"
        />
        <p className="text-xs text-zinc-600 mt-1">{caption.length} / 2,200</p>
      </div>

      {/* Hashtags */}
      <div>
        <label className="block text-[13px] font-medium text-zinc-400 mb-1.5">Hashtags</label>
        <textarea
          value={hashtags}
          onChange={(e) => setHashtags(e.target.value)}
          rows={2}
          placeholder="#carousel #design #content"
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 text-zinc-100 text-sm p-2.5 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500/50 resize-y"
        />
      </div>

      {/* Schedule */}
      <div>
        <label className="block text-[13px] font-medium text-zinc-400 mb-1.5">
          Schedule <span className="text-zinc-600">(optional)</span>
        </label>
        <input
          type="datetime-local"
          value={scheduledAt}
          onChange={(e) => setScheduledAt(e.target.value)}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 text-zinc-100 text-sm p-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500/50"
        />
        {scheduledAt && (
          <button
            onClick={() => setScheduledAt('')}
            className="text-xs text-zinc-500 hover:text-zinc-300 mt-1"
          >
            Clear schedule
          </button>
        )}
      </div>

      {/* Submit */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="flex-1 rounded-lg bg-orange-500 hover:bg-orange-400 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors"
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Creating...
            </span>
          ) : scheduledAt ? (
            'Create & Schedule'
          ) : (
            'Create Draft'
          )}
        </button>
      </div>
    </div>
  )
}
