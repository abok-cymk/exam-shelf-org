import { ViewTransition } from 'react'
import Header from './components/Header'
import PaperDetail from './components/PaperDetail'
import ShelfView from './components/ShelfView'
import { useLibrary } from './features/library/useLibrary'
import { usePapers } from './features/papers/usePapers'
import { useShelf } from './features/papers/useShelf'
import { useHashId } from './lib/useHashId'

export default function App() {
  const { papers, loading } = usePapers()
  const library = useLibrary()
  const shelf = useShelf(papers, library.saved)
  const id = useHashId()
  const open = papers.find(p => p.id === id)
  return <>
    <Header shelf={shelf} onSignOut={library.signOut} />
    <main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-6">
      <ViewTransition key={open?.id ?? 'shelf'}>
        <div>{open ? <PaperDetail paper={open} onDownload={library.download} />
          : <ShelfView shelf={shelf} saved={library.saved} loading={loading} />}</div>
      </ViewTransition>
    </main>
    <p role="status" className={library.message ? 'fixed inset-x-4 bottom-4 mx-auto max-w-md rounded-lg bg-[#202124] px-4 py-3 text-sm text-white' : 'sr-only'}>{library.message}</p>
    <footer className="border-t border-gray-200 text-sm text-gray-600"><details className="mx-auto max-w-5xl px-4 py-5">
      <summary>Privacy</summary><p className="mt-2">When you sign in we receive your name, email and profile picture from Google. We also record which samples you download.</p>
    </details></footer>
  </>
}
