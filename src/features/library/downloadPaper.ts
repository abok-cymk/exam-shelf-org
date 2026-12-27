import { supabase } from '../../lib/supabase'
import type { Paper } from '../papers/types'
export const CACHE = 'my-papers'

// Returns true when the paper was fetched for the first time
export async function downloadPaper(p: Paper) {
  const cache = await caches.open(CACHE)
  let file = await (await cache.match(`/papers/${p.id}`))?.blob()
  const fresh = !file
  if (!file) {
    const { data, error } = await supabase!.storage.from('samples').download(p.file_path)
    if (error) throw error
    file = data
    await cache.put(`/papers/${p.id}`, new Response(file))
    const { error: logError } = await supabase!.from('downloads').insert({ paper_id: p.id })
    if (logError) console.warn('Download not recorded', logError.message)
  }
  const url = URL.createObjectURL(file)
  Object.assign(document.createElement('a'), { href: url, download: `${p.title}.pdf` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return fresh
}
