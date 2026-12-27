import SignIn from '../features/auth/SignIn'
import { useSession } from '../features/auth/SessionProvider'
import type { Shelf } from '../features/papers/useShelf'

export default function Header({ shelf, onSignOut }: { shelf: Shelf; onSignOut: () => void }) {
  const session = useSession()
  const name: string = session?.user.user_metadata.full_name ?? session?.user.email ?? ''
  const home = () => { location.hash = '' }
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <a href="#" className="mr-auto text-xl font-bold sm:mr-0">Exam Shelf</a>
        <input type="search" className="order-last min-h-11 w-full rounded-full bg-[#f1f3f4] px-5 sm:order-0 sm:w-auto sm:flex-1" placeholder="Search by subject or class" aria-label="Search papers" value={shelf.query} onChange={e => { shelf.dispatch({ type: 'query', value: e.target.value }); home() }} />
        {session ? <details className="relative">
          <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full bg-[#174ea6] font-bold text-white" aria-label="Account">{name[0]?.toUpperCase()}</summary>
          <div className="absolute right-0 mt-2 w-60 rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
            <p className="truncate font-semibold">{name}</p><p className="mb-3 truncate text-sm text-gray-600">{session.user.email}</p>
            <button className="min-h-11 w-full rounded-full border border-gray-300 text-sm font-semibold" onClick={onSignOut}>Sign out</button>
          </div></details> : <SignIn compact />}
      </div>
    </header>
  )
}
