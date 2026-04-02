import { useState, useEffect, useCallback } from 'react'
import { format } from 'date-fns'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { getAnalytics } from '../api/analytics'
import { useAccounts } from '../contexts/AccountContext'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import type { AnalyticsData } from '../types'

export default function AnalyticsPage() {
  const { selectedAccountId, accounts } = useAccounts()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(false)

  const accountId = selectedAccountId || accounts[0]?.id

  const fetchAnalytics = useCallback(async () => {
    if (!accountId) return
    setLoading(true)
    try {
      const result = await getAnalytics(accountId)
      setData(result)
    } catch (err) {
      console.error('Failed to fetch analytics', err)
    } finally {
      setLoading(false)
    }
  }, [accountId])

  useEffect(() => {
    fetchAnalytics()
  }, [fetchAnalytics])

  if (!accountId) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-extrabold text-zinc-50 tracking-tight animate-fade-in-up">Analytics</h1>
        <EmptyState
          icon={<svg className="w-5 h-5 text-zinc-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75Z" /></svg>}
          title="Select an account to view analytics"
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-extrabold text-zinc-50 tracking-tight animate-fade-in-up">Analytics</h1>

      {loading ? (
        <LoadingSpinner />
      ) : !data || data.metrics.total_posts === 0 ? (
        <EmptyState
          icon={<svg className="w-5 h-5 text-zinc-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75Z" /></svg>}
          title="No analytics data yet"
          description="Publish posts and wait for metrics to be fetched."
        />
      ) : (
        <>
          {/* Metric cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in-up stagger-1">
            {[
              { label: 'Posts', value: data.metrics.total_posts, color: 'text-zinc-100' },
              { label: 'Impressions', value: data.metrics.total_impressions, color: 'text-sky-400' },
              { label: 'Reach', value: data.metrics.total_reach, color: 'text-emerald-400' },
              { label: 'Likes', value: data.metrics.total_likes, color: 'text-rose-400' },
              { label: 'Comments', value: data.metrics.total_comments, color: 'text-amber-400' },
              { label: 'Saves', value: data.metrics.total_saves, color: 'text-violet-400' },
              { label: 'Shares', value: data.metrics.total_shares, color: 'text-orange-400' },
            ].map((metric) => (
              <div key={metric.label} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 stat-glow">
                <p className={`text-2xl font-bold font-mono-data ${metric.color}`}>{metric.value.toLocaleString()}</p>
                <p className="text-xs text-zinc-500 mt-1">{metric.label}</p>
              </div>
            ))}
          </div>

          {/* Chart */}
          {data.top_posts.length > 0 && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6 animate-fade-in-up stagger-2">
              <h2 className="text-base font-semibold text-zinc-100 mb-4">Top Posts by Impressions</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.top_posts.slice(0, 8)} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis
                      dataKey="title"
                      tick={{ fill: '#71717a', fontSize: 11 }}
                      tickFormatter={(v: string) => v ? (v.length > 12 ? v.slice(0, 12) + '...' : v) : 'Untitled'}
                    />
                    <YAxis tick={{ fill: '#71717a', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: 8 }}
                      labelStyle={{ color: '#e4e4e7' }}
                      itemStyle={{ color: '#a1a1aa' }}
                    />
                    <Bar dataKey="impressions" fill="#f97316" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="reach" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Top posts table */}
          {data.top_posts.length > 0 && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 overflow-hidden animate-fade-in-up stagger-3">
              <div className="p-4 border-b border-zinc-800">
                <h2 className="text-base font-semibold text-zinc-100">Top Performing Posts</h2>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-zinc-500 uppercase tracking-wider">
                    <th className="text-left px-4 py-2">Post</th>
                    <th className="text-right px-4 py-2">Impressions</th>
                    <th className="text-right px-4 py-2">Reach</th>
                    <th className="text-right px-4 py-2">Likes</th>
                    <th className="text-right px-4 py-2">Comments</th>
                  </tr>
                </thead>
                <tbody>
                  {data.top_posts.map((post) => (
                    <tr key={post.id} className="border-t border-zinc-800/50 hover:bg-zinc-800/30">
                      <td className="px-4 py-2.5">
                        <p className="text-sm text-zinc-200">{post.title || 'Untitled'}</p>
                        <p className="text-[11px] text-zinc-600">
                          {post.published_at && format(new Date(post.published_at), 'MMM d, yyyy')}
                        </p>
                      </td>
                      <td className="text-right px-4 py-2.5 text-sm font-mono-data text-zinc-300">{post.impressions.toLocaleString()}</td>
                      <td className="text-right px-4 py-2.5 text-sm font-mono-data text-zinc-300">{post.reach.toLocaleString()}</td>
                      <td className="text-right px-4 py-2.5 text-sm font-mono-data text-zinc-300">{post.likes.toLocaleString()}</td>
                      <td className="text-right px-4 py-2.5 text-sm font-mono-data text-zinc-300">{post.comments.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}
