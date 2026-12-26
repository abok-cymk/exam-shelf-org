import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import SignIn from './SignIn'

type Paper = { id: string; title: string; grade: string; subject: string; preview: string; file_path: string; series?: string }
const curriculumOf = (p: Paper) => p.grade.startsWith('Form') ? '8-4-4' : 'CBC'
const seriesOf = (p: Paper) => p.series || 'Free samples'
const colors: Record<string, string> = { Mathematics: '#174ea6', English: '#a50e0e', Kiswahili: '#0d652d', Chemistry: '#681da8', Biology: '#00695c', Physics: '#8a4600' }
const CACHE = 'my-papers'
const stored = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k)!) ?? d } catch { return d } }

function Cover({ p }: { p: Paper }) {
  return <div className="w-full rounded-r-lg rounded-l-sm border-l-10 border-black/30 p-3 pt-8 shadow-md"
    style={{ aspectRatio: '3 / 4', background: colors[p.subject] ?? '#3c4043' }}>
    <div className="rounded bg-white px-3 py-3 text-left text-[#202124]">
      <span className="block font-bold leading-tight wrap-break-word">{p.subject}</span>
      <span className="mt-2 block border-t border-gray-300 pt-1 text-sm">{p.grade}</span>
    </div>
  </div>
}

export default function App() {
  const [papers, setPapers] = useState<Paper[]>(() => stored('papers', []))
  const [loading, setLoading] = useState(!!supabase && papers.length === 0)
  const [session, setSession] = useState<Session | null>(null)
  const [saved, setSaved] = useState<string[]>(() => stored('saved', []))
  const [q, setQ] = useState('')
  const [grade, setGrade] = useState('All')
  const [pick, setPick] = useState('')
  const [series, setSeries] = useState('All')
  const [mine, setMine] = useState(false)
  const [openId, setOpenId] = useState(location.hash.slice(1))
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const open = papers.find(p => p.id === openId)

  useEffect(() => {
    const onHash = () => { setOpenId(location.hash.slice(1)); setMsg(''); scrollTo(0, 0) }
    addEventListener('hashchange', onHash)
    supabase?.from('papers').select('*').then(({ data }) => {
      if (data) { setPapers(data); localStorage.setItem('papers', JSON.stringify(data)) }
      setLoading(false)
    })
    const sub = supabase?.auth.onAuthStateChange((_, s) => setSession(s)).data.subscription
    return () => { removeEventListener('hashchange', onHash); sub?.unsubscribe() }
  }, [])

  async function signOut() {
    await supabase?.auth.signOut()
    await caches.delete(CACHE); localStorage.removeItem('saved'); setSaved([]); setMsg('Signed out.')
  }

  async function download(p: Paper) {
    setBusy(true); setMsg('')
    try {
      const cache = await caches.open(CACHE)
      let file = await (await cache.match(`/papers/${p.id}`))?.blob()
      if (!file) {
        const { data, error } = await supabase!.storage.from('samples').download(p.file_path)
        if (error) throw error
        file = data
        await cache.put(`/papers/${p.id}`, new Response(file))
        const next = [...new Set([...saved, p.id])]
        setSaved(next); localStorage.setItem('saved', JSON.stringify(next))
        await supabase!.from('downloads').insert({ paper_id: p.id })
      }
      const a = document.createElement('a')
      a.href = URL.createObjectURL(file); a.download = `${p.title}.pdf`; a.click()
      setMsg('Downloaded. It is also in My library.')
    } catch { setMsg('Could not download. Check your connection and try again.') }
    setBusy(false)
  }

  const home = () => { location.hash = '' }
  const curriculum = pick || (papers[0] ? curriculumOf(papers[0]) : 'CBC')
  const inCurriculum = papers.filter(p => curriculumOf(p) === curriculum)
  const grades = [...new Set(inCurriculum.map(p => p.grade))].sort()
  const inClass = inCurriculum.filter(p => grade === 'All' || p.grade === grade)
  const seriesList = ['All', ...new Set(inClass.map(seriesOf))]
  // Search and My library look across every curriculum and class
  const browsing = !mine && !q.trim()
  const pool = mine ? papers.filter(p => saved.includes(p.id))
    : browsing ? inClass.filter(p => series === 'All' || seriesOf(p) === series) : papers
  const shown = pool.filter(p => `${p.title} ${p.subject} ${p.grade}`.toLowerCase().includes(q.trim().toLowerCase()))
  const choose = (c: string) => { setPick(c); setGrade('All'); setSeries('All') }
  const chip = (on: boolean) => `min-h-11 whitespace-nowrap rounded-full border px-5 text-sm font-medium ${on ? 'border-[#e8f0fe] bg-[#e8f0fe] text-[#174ea6]' : 'border-gray-300 hover:bg-gray-50'}`
  const grid = 'grid grid-cols-2 content-start gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4'
  const name: string = session?.user.user_metadata.full_name ?? session?.user.email ?? ''

  return <>
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <a href="#" className="mr-auto text-xl font-bold sm:mr-0">Exam Shelf</a>
        <input type="search" className="order-last min-h-11 w-full rounded-full bg-[#f1f3f4] px-5 sm:order-0 sm:w-auto sm:flex-1" placeholder="Search by subject or class" aria-label="Search papers" value={q} onChange={e => { setQ(e.target.value); home() }} />
        {session ? <details className="relative">
          <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full bg-[#174ea6] font-bold text-white" aria-label="Account">{name[0]?.toUpperCase()}</summary>
          <div className="absolute right-0 mt-2 w-60 rounded-xl border border-gray-200 bg-white p-4 shadow-lg">
            <p className="truncate font-semibold">{name}</p><p className="mb-3 truncate text-sm text-gray-600">{session.user.email}</p>
            <button className="min-h-11 w-full rounded-full border border-gray-300 text-sm font-semibold" onClick={signOut}>Sign out</button>
          </div></details> : <SignIn compact />}
      </div>
    </header>

    <main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-6">
      {open ? <article className="grid gap-8 sm:grid-cols-[220px_1fr]">
        <div className="mx-auto w-44 sm:w-full"><Cover p={open} /></div>
        <div>
          <button className="min-h-11 text-sm font-semibold text-[#1a73e8]" onClick={home}>Back to shelf</button>
          <h1 className="text-3xl font-bold">{open.title}</h1>
          <p className="mb-5 mt-1 text-gray-600">{open.subject}, {open.grade}. Free sample.</p>
          {session ? <button disabled={busy} className="min-h-12 w-full rounded-full bg-[#1a73e8] px-8 font-semibold text-white disabled:opacity-60 sm:w-auto" onClick={() => download(open)}>{busy ? 'Downloading…' : 'Download PDF'}</button>
            : <><p className="mb-2 text-sm">Sign in to download this paper.</p><SignIn /></>}
          <h2 className="mb-2 mt-8 text-lg font-bold">Preview</h2>
          <p className="max-w-prose whitespace-pre-line rounded-lg border border-gray-200 p-5 leading-relaxed">{open.preview}</p>
        </div>
      </article> : <>
        <h1 className="text-2xl font-bold">{mine ? 'My library' : 'Practice papers'}</h1>
        <p className="mb-5 text-gray-600">{mine ? 'Saved papers you can open without internet.' : 'Preview a paper, then download it free.'}</p>
        <nav className="mb-4 flex gap-2">
          <button className={chip(!mine)} onClick={() => setMine(false)}>Papers</button>
          <button className={chip(mine)} onClick={() => setMine(true)}>My library</button>
        </nav>
        {browsing && <div className="mb-6 flex flex-wrap gap-3">
          <div className="flex rounded-xl bg-[#f1f3f4] p-1" role="group" aria-label="Curriculum">
            {['CBC', '8-4-4'].map(c => <button key={c} aria-pressed={curriculum === c} onClick={() => choose(c)}
              className={`min-h-11 rounded-lg px-5 text-sm font-semibold ${curriculum === c ? 'bg-white shadow-sm' : 'text-gray-600'}`}>{c}</button>)}
          </div>
          <select aria-label="Class" className="min-h-12 rounded-xl border border-gray-300 bg-white px-4" value={grade} onChange={e => { setGrade(e.target.value); setSeries('All') }}>
            <option value="All">All classes</option>{grades.map(g => <option key={g}>{g}</option>)}
          </select>
          <select aria-label="Series" className="min-h-12 rounded-xl border border-gray-300 bg-white px-4 md:hidden" value={series} onChange={e => setSeries(e.target.value)}>
            {seriesList.map(x => <option key={x} value={x}>{x === 'All' ? 'All series' : x}</option>)}
          </select>
        </div>}
        <div className={browsing ? 'grid gap-6 md:grid-cols-[220px_1fr]' : ''}>
          {browsing && <aside className="hidden self-start rounded-xl border border-gray-200 p-3 md:block">
            <h2 className="px-3 py-2 font-bold">Series</h2>
            {seriesList.map(x => <button key={x} aria-pressed={series === x} onClick={() => setSeries(x)}
              className={`block min-h-11 w-full rounded-lg px-3 text-left text-sm ${series === x ? 'bg-[#e8f0fe] font-semibold text-[#174ea6]' : 'hover:bg-gray-50'}`}>{x === 'All' ? 'All series' : x}</button>)}
          </aside>}
          <div>
        {loading ? <div className={grid} aria-label="Loading papers">{[1, 2, 3, 4, 5].map(i => <div key={i} className="animate-pulse rounded-lg bg-gray-100" style={{ aspectRatio: '3 / 4' }} />)}</div>
          : shown.length === 0 ? <p className="rounded-lg bg-[#f8f9fa] p-8 text-center">{mine ? 'Nothing saved yet. Download a paper and it will appear here.' : 'No papers here yet. Try another class or curriculum.'}</p>
          : <ul className={grid}>{shown.map(p => <li key={p.id}><a href={`#${p.id}`} className="block">
              <Cover p={p} /><span className="mt-3 block font-semibold leading-snug">{p.title}</span>
              <span className="text-sm text-gray-600">{saved.includes(p.id) ? 'In your library' : 'Free sample'}</span></a></li>)}</ul>}
          </div>
        </div>
      </>}
    </main>

    <p role="status" className={msg ? 'fixed inset-x-4 bottom-4 mx-auto max-w-md rounded-lg bg-[#202124] px-4 py-3 text-sm text-white' : 'sr-only'}>{msg}</p>
    <footer className="border-t border-gray-200 text-sm text-gray-600"><details className="mx-auto max-w-5xl px-4 py-5">
      <summary>Privacy</summary><p className="mt-2">When you sign in we receive your name, email and profile picture from Google. We also record which samples you download.</p>
    </details></footer>
  </>
}
