import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getOauthUrl, connectWithCode } from '../api/accounts'
import { useAccounts } from '../contexts/AccountContext'
import { useFlash } from '../contexts/FlashContext'
import LoadingSpinner from '../components/LoadingSpinner'

export default function AccountConnectPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { setFlash } = useFlash()
  const { refetch } = useAccounts()
  const [connecting, setConnecting] = useState(false)
  const connectingRef = useRef(false)

  // Handle OAuth callback code
  const code = searchParams.get('code')

  useEffect(() => {
    if (code && !connectingRef.current) {
      connectingRef.current = true
      handleConnect(code)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  const handleConnect = async (authCode: string) => {
    setConnecting(true)
    try {
      const result = await connectWithCode(authCode)
      setFlash('notice', `Connected ${result.accounts.length} Instagram account(s).`)
      refetch()
      navigate('/')
    } catch {
      setFlash('alert', 'Failed to connect Instagram account.')
      setConnecting(false)
    }
  }

  const handleStartOAuth = async () => {
    try {
      const { url } = await getOauthUrl()
      window.location.href = url
    } catch {
      setFlash('alert', 'Failed to get OAuth URL. Check your FACEBOOK_APP_ID configuration.')
    }
  }

  if (connecting) {
    return (
      <div className="text-center py-20">
        <LoadingSpinner />
        <p className="text-sm text-zinc-500 mt-4">Connecting your Instagram account...</p>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto py-12">
      <div className="text-center mb-8 animate-fade-in-up">
        <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 mb-4">
          <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
          </svg>
        </div>
        <h1 className="font-display text-2xl font-extrabold text-zinc-50 tracking-tight">Connect Instagram</h1>
        <p className="text-sm text-zinc-500 mt-2 max-w-sm mx-auto">
          Connect your Facebook page and its linked Instagram Business Account to start managing your content.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6 animate-fade-in-up stagger-1">
        <h2 className="text-base font-semibold text-zinc-100 mb-3">How it works</h2>
        <ol className="space-y-3 text-sm text-zinc-400">
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold flex items-center justify-center">1</span>
            Click the button below to authenticate with Facebook
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold flex items-center justify-center">2</span>
            Select the Facebook Page linked to your Instagram Business Account
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold flex items-center justify-center">3</span>
            Your Instagram accounts will appear in the sidebar
          </li>
        </ol>

        <button
          onClick={handleStartOAuth}
          className="mt-6 w-full rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-200"
        >
          Connect with Facebook
        </button>
      </div>

      <div className="text-center mt-6 animate-fade-in-up stagger-2">
        <button
          onClick={() => navigate('/')}
          className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          Back to Calendar
        </button>
      </div>
    </div>
  )
}
