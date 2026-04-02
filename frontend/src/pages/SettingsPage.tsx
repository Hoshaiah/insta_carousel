import { useState, useEffect } from 'react'
import { getAppSettings, updateAppSettings } from '../api/settings'
import { useApi } from '../hooks/useApi'
import { useFlash } from '../contexts/FlashContext'
import LoadingSpinner from '../components/LoadingSpinner'

export default function SettingsPage() {
  const { data, loading, refetch } = useApi(getAppSettings)
  const { setFlash } = useFlash()

  const [form, setForm] = useState({
    timezone: 'UTC',
    auto_publish_enabled: false,
    content_base_path: '',
  })

  useEffect(() => {
    if (data?.setting) {
      setForm({
        timezone: data.setting.timezone || 'UTC',
        auto_publish_enabled: data.setting.auto_publish_enabled,
        content_base_path: data.setting.content_base_path || '',
      })
    }
  }, [data])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const result = await updateAppSettings(form)
      setFlash('notice', result.message)
      refetch()
    } catch {
      setFlash('alert', 'Failed to save settings.')
    }
  }

  if (loading || !data) return <LoadingSpinner />

  const { timezones } = data

  return (
    <div className="space-y-8 max-w-3xl">
      <h1 className="font-display text-2xl font-extrabold text-zinc-50 tracking-tight animate-fade-in-up">Settings</h1>

      {/* Configuration */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6 animate-fade-in-up stagger-1">
        <h2 className="text-base font-semibold text-zinc-100 mb-5">Configuration</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[13px] font-medium text-zinc-400 mb-1.5">Local Backup Path</label>
            <input
              type="text"
              value={form.content_base_path}
              onChange={(e) => setForm({ ...form, content_base_path: e.target.value })}
              className="block w-full rounded-lg border border-zinc-700 bg-zinc-800/50 text-zinc-100 text-sm p-2.5 focus:border-orange-500 focus:ring-orange-500 placeholder-zinc-600"
              placeholder="local_storage"
            />
            <p className="mt-1.5 text-xs text-zinc-600">
              Folder inside the project directory where slides are backed up, organized by account and post. Leave empty to disable.
            </p>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-zinc-400 mb-1.5">Timezone</label>
            <select
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
              className="block w-full rounded-lg border border-zinc-700 bg-zinc-800/50 text-zinc-100 text-sm p-2.5 focus:border-orange-500 focus:ring-orange-500"
            >
              {timezones.map((tz) => (
                <option key={tz.name} value={tz.name}>{tz.display}</option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.auto_publish_enabled}
              onChange={(e) => setForm({ ...form, auto_publish_enabled: e.target.checked })}
              className="rounded border-zinc-600 bg-zinc-800 text-orange-500 focus:ring-orange-500 focus:ring-offset-zinc-900"
            />
            <span className="text-sm text-zinc-300">Auto-publish scheduled posts</span>
          </label>

          <div className="pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-orange-500/20 hover:shadow-orange-400/30 transition-all duration-200"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
