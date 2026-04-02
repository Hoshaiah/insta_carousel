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
                  className={`border-b border-r border-zinc-800 p-1.5 ${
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
