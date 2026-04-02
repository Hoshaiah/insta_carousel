import { useState, useEffect, useCallback } from 'react'
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, format, addMonths, subMonths,
  isSameMonth, isSameDay, isToday, addWeeks, subWeeks,
} from 'date-fns'
import { getCalendarPosts } from '../api/calendar'
import { useAccounts } from '../contexts/AccountContext'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import type { CalendarPost } from '../types'

type ViewMode = 'month' | 'week'

export default function CalendarPage() {
  const { selectedAccountId } = useAccounts()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>('month')
  const [posts, setPosts] = useState<CalendarPost[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    try {
      let start: Date, end: Date
      if (viewMode === 'month') {
        start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 0 })
        end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 0 })
      } else {
        start = startOfWeek(currentDate, { weekStartsOn: 0 })
        end = endOfWeek(currentDate, { weekStartsOn: 0 })
      }

      const params: { start: string; end: string; account_id?: number } = {
        start: format(start, 'yyyy-MM-dd'),
        end: format(end, 'yyyy-MM-dd'),
      }
      if (selectedAccountId) params.account_id = selectedAccountId
      const data = await getCalendarPosts(params)
      setPosts(data.posts)
    } catch (err) {
      console.error('Failed to fetch calendar posts', err)
    } finally {
      setLoading(false)
    }
  }, [currentDate, viewMode, selectedAccountId])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  const navigate = (dir: 'prev' | 'next') => {
    if (viewMode === 'month') {
      setCurrentDate(dir === 'prev' ? subMonths(currentDate, 1) : addMonths(currentDate, 1))
    } else {
      setCurrentDate(dir === 'prev' ? subWeeks(currentDate, 1) : addWeeks(currentDate, 1))
    }
  }

  const days = (() => {
    if (viewMode === 'month') {
      const monthStart = startOfMonth(currentDate)
      const monthEnd = endOfMonth(currentDate)
      return eachDayOfInterval({
        start: startOfWeek(monthStart, { weekStartsOn: 0 }),
        end: endOfWeek(monthEnd, { weekStartsOn: 0 }),
      })
    }
    return eachDayOfInterval({
      start: startOfWeek(currentDate, { weekStartsOn: 0 }),
      end: endOfWeek(currentDate, { weekStartsOn: 0 }),
    })
  })()

  const getPostsForDay = (day: Date) =>
    posts.filter((p) => {
      const date = p.scheduled_at || p.published_at
      return date && isSameDay(new Date(date), day)
    })

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in-up">
        <h1 className="font-display text-2xl font-extrabold text-zinc-50 tracking-tight">
          {format(currentDate, viewMode === 'month' ? 'MMMM yyyy' : "'Week of' MMM d, yyyy")}
        </h1>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-zinc-700 overflow-hidden">
            <button
              onClick={() => setViewMode('month')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'month' ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'week' ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Week
            </button>
          </div>
          <button
            onClick={() => setCurrentDate(new Date())}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-200 border border-zinc-700 hover:border-zinc-600 transition-colors"
          >
            Today
          </button>
          <div className="flex rounded-lg border border-zinc-700 overflow-hidden">
            <button onClick={() => navigate('prev')} className="px-2 py-1.5 text-zinc-400 hover:text-zinc-200 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
            </button>
            <button onClick={() => navigate('next')} className="px-2 py-1.5 text-zinc-400 hover:text-zinc-200 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="animate-fade-in-up stagger-1">
          {/* Day headers */}
          <div className="grid grid-cols-7 mb-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center text-[11px] font-semibold text-zinc-600 uppercase tracking-wider py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className={`grid grid-cols-7 border-t border-l border-zinc-800 ${viewMode === 'week' ? 'min-h-[200px]' : ''}`}>
            {days.map((day) => {
              const dayPosts = getPostsForDay(day)
              const inMonth = viewMode === 'month' ? isSameMonth(day, currentDate) : true

              return (
                <div
                  key={day.toISOString()}
                  onClick={() => setSelectedDay(day)}
                  className={`border-b border-r border-zinc-800 p-1.5 cursor-pointer hover:bg-zinc-800/50 transition-colors ${
                    viewMode === 'month' ? 'min-h-[100px]' : 'min-h-[160px]'
                  } ${!inMonth ? 'opacity-40' : ''}`}
                >
                  <div className={`text-right text-xs font-medium mb-1 ${
                    isToday(day) ? 'text-orange-400' : 'text-zinc-500'
                  }`}>
                    {isToday(day) ? (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-orange-500 text-zinc-950 font-bold">
                        {format(day, 'd')}
                      </span>
                    ) : (
                      format(day, 'd')
                    )}
                  </div>
                  <div className="space-y-0.5">
                    {dayPosts.slice(0, 3).map((post) => (
                      <CalendarPostChip key={post.id} post={post} />
                    ))}
                    {dayPosts.length > 3 && (
                      <p className="text-[10px] text-zinc-600 pl-1">+{dayPosts.length - 3} more</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Day View Modal */}
      {selectedDay && (
        <DayViewModal
          day={selectedDay}
          posts={getPostsForDay(selectedDay)}
          onClose={() => setSelectedDay(null)}
        />
      )}
    </div>
  )
}

function DayViewModal({ day, posts, onClose }: { day: Date; posts: CalendarPost[]; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative max-w-md w-full bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl animate-fade-in-up max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <h2 className="font-display text-lg font-bold text-zinc-100">
            {format(day, 'EEEE, MMMM d, yyyy')}
          </h2>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded-lg hover:bg-zinc-800"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Post list */}
        <div className="overflow-y-auto flex-1 p-3">
          {posts.length === 0 ? (
            <div className="py-10 text-center">
              <div className="text-zinc-600 text-sm">No posts scheduled</div>
            </div>
          ) : (
            <div className="space-y-2">
              {posts.map((post) => {
                const time = post.scheduled_at || post.published_at
                return (
                  <div key={post.id} className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-zinc-800/60 hover:bg-zinc-800 transition-colors">
                    {post.cover_image_url ? (
                      <img
                        src={post.cover_image_url}
                        alt=""
                        className="w-10 h-10 rounded object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded bg-zinc-700 flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-zinc-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
                        </svg>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-zinc-200 font-medium truncate">
                          {post.title || 'Untitled'}
                        </span>
                        <StatusBadge status={post.status} />
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-500">
                        <span className="font-mono-data">
                          {time ? format(new Date(time), 'h:mm a').toLowerCase() : '--'}
                        </span>
                        <span>@{post.account_username}</span>
                        <span>{post.slide_count} slide{post.slide_count !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function CalendarPostChip({ post }: { post: CalendarPost }) {
  const time = post.scheduled_at || post.published_at
  return (
    <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-800/80 hover:bg-zinc-800 transition-colors cursor-pointer group">
      <span className="text-[10px] text-zinc-500 font-mono-data flex-shrink-0">
        {time ? format(new Date(time), 'h:mma').toLowerCase() : '--'}
      </span>
      <span className="text-[11px] text-zinc-300 truncate flex-1 group-hover:text-zinc-100">
        {post.title || 'Untitled'}
      </span>
      <StatusBadge status={post.status} />
    </div>
  )
}
