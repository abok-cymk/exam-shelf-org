import { startTransition, useEffect, useState } from 'react'
// A transition (not useSyncExternalStore) so <ViewTransition> can animate it
export function useHashId() {
  const [id, setId] = useState(location.hash.slice(1))
  useEffect(() => {
    const onHash = () => { startTransition(() => setId(location.hash.slice(1))); scrollTo(0, 0) }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  return id
}
