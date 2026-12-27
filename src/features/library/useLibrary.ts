import { useEffect, useOptimistic, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { stored, store } from '../../lib/storage'
import type { Paper } from '../papers/types'
import { CACHE, downloadPaper } from './downloadPaper'

export function useLibrary() {
  const [saved, setSaved] = useState<string[]>(() => stored('saved', []))
  const [optimistic, addOptimistic] = useOptimistic(saved, (list, id: string) => [...new Set([...list, id])])
  const [message, setMessage] = useState('')
  const update = (next: (list: string[]) => string[]) => setSaved(list => { const n = next(list); store('saved', n); return n })
  useEffect(() => {
    const clear = () => setMessage('')
    addEventListener('hashchange', clear)
    return () => removeEventListener('hashchange', clear)
  }, [])

  // Call from a form action: the optimistic entry rolls back by itself on failure
  async function download(p: Paper) {
    setMessage('')
    addOptimistic(p.id)
    try {
      if (await downloadPaper(p)) update(list => [...new Set([...list, p.id])])
      setMessage('Downloaded. It is also in My library.')
    } catch { setMessage('Could not download. Check your connection and try again.') }
  }
  async function signOut() {
    await supabase?.auth.signOut()
    await caches.delete(CACHE)
    update(() => []); setMessage('Signed out.')
  }
  return { saved: optimistic, message, download, signOut }
}
