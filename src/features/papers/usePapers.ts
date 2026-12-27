import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { stored, store } from '../../lib/storage'
import type { Paper } from './types'

export function usePapers() {
  const [papers, setPapers] = useState<Paper[]>(() => stored('papers', []))
  const [loading, setLoading] = useState(!!supabase && papers.length === 0)
  useEffect(() => {
    let active = true
    supabase?.from('papers').select('id,title,grade,subject,preview,file_path,series').then(({ data }) => {
      if (!active) return
      if (data) { setPapers(data); store('papers', data) }
      setLoading(false)
    })
    return () => { active = false }
  }, [])
  return { papers, loading }
}
