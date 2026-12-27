import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'

declare global { interface Window { google?: any } }
const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
let ready: Promise<void> | undefined

// Load and initialise Google's library once, so every button shares one nonce
function load() {
  return ready ??= (async () => {
    const nonce = crypto.randomUUID()
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce))
    const hashed = [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('')
    await new Promise<void>((resolve, reject) => {
      const s = document.createElement('script')
      s.src = 'https://accounts.google.com/gsi/client'
      s.onload = () => resolve(); s.onerror = () => { s.remove(); ready = undefined; reject() }
      document.head.append(s)
    })
    window.google.accounts.id.initialize({
      client_id: clientId, nonce: hashed,
      callback: async (r: { credential: string }) => {
        const { error } = await supabase!.auth.signInWithIdToken({ provider: 'google', token: r.credential, nonce })
        if (error) alert('Sign-in did not finish. Please try again.')
      },
    })
  })()
}

export default function SignIn({ compact = false }: { compact?: boolean }) {
  const el = useRef<HTMLDivElement>(null)
  const [fallback, setFallback] = useState(!clientId || !supabase)
  useEffect(() => {
    if (fallback) return
    load().then(() => el.current && window.google.accounts.id.renderButton(el.current,
      { theme: 'outline', size: 'large', shape: 'pill', text: compact ? 'signin' : 'continue_with' }))
      .catch(() => setFallback(true))
  }, [fallback, compact])
  if (!fallback) return <div ref={el} className="min-h-11" />
  return <button className="min-h-11 rounded-full border border-gray-300 px-5 text-sm font-semibold"
    onClick={() => supabase?.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } })}>Sign in</button>
}
