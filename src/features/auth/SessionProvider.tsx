import { createContext, use, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'

const SessionContext = createContext<Session | null>(null)
export const useSession = () => use(SessionContext)
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  useEffect(() => {
    const sub = supabase?.auth.onAuthStateChange((_, s) => setSession(s)).data.subscription
    return () => sub?.unsubscribe()
  }, [])
  return <SessionContext value={session}>{children}</SessionContext>
}
