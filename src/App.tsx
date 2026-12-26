import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

type Paper = { id: string; title: string; grade: string; subject: string; preview: string; file_path: string }
const demo: Paper[] = ['Mathematics', 'English', 'Kiswahili', 'Chemistry'].map((s, i) => ({
  id: `demo-${i}`, title: `${s} practice paper 1`, grade: 'Form 4', subject: s,
  preview: 'Preview questions will appear here once you add your samples.', file_path: '' }))
const colors: Record<string, string> = { Mathematics: '#174ea6', English: '#a50e0e', Kiswahili: '#0d652d', Chemistry: '#681da8' }
const CACHE = 'my-papers'
const stored = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k)!) ?? d } catch { return d } }

function Cover({ p }: { p: Paper }) {
  return <div className="aspect-2/3]= rounded p-3 flex flex-col justify-between text-white text-left border-l-8 border-black/25"
    style={{ background: colors[p.subject] ?? '#3c4043' }}>
    <span className="text-lg font-bold leading-tight wrap-break-word">{p.subject}</span><span className="text-sm">{p.grade}</span></div>
}

export default function App() {
  const [papers, setPapers] = useState<Paper[]>(() => supabase ? stored('papers', []) : demo)
  const [session, setSession] = useState<Session | null>(null)
  const [saved, setSaved] = useState<string[]>(() => stored('saved', []))
  const [q, setQ] = useState('')
  const [grade, setGrade] = useState('All')
  const [mine, setMine] = useState(false)
  const [open, setOpen] = useState<Paper | null>(null)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!supabase) return
    supabase.from('papers').select('*').then(({ data }) => {
      if (data) { setPapers(data); localStorage.setItem('papers', JSON.stringify(data)) }
    })
    const { data } = supabase.auth.onAuthStateChange((_, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const signIn = () => supabase
    ? supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } })
    : setMsg('Demo mode. Add your Supabase keys to turn on sign-in.')

  async function signOut() {
    await supabase?.auth.signOut()
    await caches.delete(CACHE); localStorage.removeItem('saved'); setSaved([])
  }

  async function save(p: Paper) {
    if (!session || !supabase) return signIn()
    setMsg('Saving…')
    const { data, error } = await supabase.storage.from('samples').download(p.file_path)
    if (error) return setMsg('Could not download. Check your connection and try again.')
    await (await caches.open(CACHE)).put(`/papers/${p.id}`, new Response(data))
    const next = [...new Set([...saved, p.id])]
    setSaved(next); localStorage.setItem('saved', JSON.stringify(next))
    await supabase.from('downloads').insert({ paper_id: p.id })
    setMsg('Saved to My library.')
  }

  async function read(p: Paper) {
    const hit = await (await caches.open(CACHE)).match(`/papers/${p.id}`)
    if (!hit) return save(p)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(await hit.blob()); a.download = `${p.title}.pdf`; a.click()
  }

  const shown = papers.filter(p => (!mine || saved.includes(p.id)) && (grade === 'All' || p.grade === grade)
    && `${p.title} ${p.subject}`.toLowerCase().includes(q.toLowerCase()))
  const chip = (on: boolean) => `px-4 py-2 rounded-full border text-sm ${on ? 'bg-[#e8f0fe] border-[#e8f0fe] text-[#174ea6] font-semibold' : 'border-gray-300'}`

  return <div className="max-w-5xl mx-auto px-4 pb-16">
    <header className="flex flex-wrap items-center gap-3 py-4">
      <h1 className="text-xl font-bold mr-auto">Exam Shelf</h1>
      <button className="text-sm font-semibold text-[#1a73e8]" onClick={session ? signOut : signIn}>{session ? 'Sign out' : 'Continue with Google'}</button>
      <input className="w-full rounded-full bg-[#f1f3f4] px-5 py-3" placeholder="Search papers" aria-label="Search papers" value={q} onChange={e => { setQ(e.target.value); setOpen(null) }} />
    </header>
    <nav className="flex gap-2 overflow-x-auto pb-4">
      {['All', ...new Set(papers.map(p => p.grade))].map(g => <button key={g} className={chip(!mine && grade === g)} onClick={() => { setGrade(g); setMine(false); setOpen(null) }}>{g}</button>)}
      <button className={chip(mine)} onClick={() => { setMine(true); setGrade('All'); setOpen(null) }}>My library</button>
    </nav>
    <p role="status" className="text-sm mb-3">{msg}</p>
    {open ? <article className="grid gap-6 sm:grid-cols-[200px_1fr]">
      <div className="w-40 sm:w-auto"><Cover p={open} /></div>
      <div>
        <button className="text-sm text-[#1a73e8]" onClick={() => setOpen(null)}>Back to shelf</button>
        <h2 className="text-2xl font-bold my-2">{open.title}</h2>
        <p className="whitespace-pre-line max-w-prose mb-6">{open.preview}</p>
        <button className="rounded-full bg-[#1a73e8] text-white px-6 py-3 font-semibold" onClick={() => saved.includes(open.id) ? read(open) : save(open)}>
          {saved.includes(open.id) ? 'Download PDF' : session ? 'Save free sample' : 'Continue with Google to save'}</button>
      </div>
    </article> : shown.length === 0 ? <p>{mine ? 'No saved papers yet. Open a sample and save it.' : 'No papers match. Try another subject or class.'}</p>
    : <ul className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-5">
      {shown.map(p => <li key={p.id}><button className="w-full text-left" onClick={() => { setOpen(p); setMsg('') }}>
        <Cover p={p} /><span className="block mt-2 text-sm font-semibold">{p.title}</span><span className="text-sm text-gray-600">Free sample</span></button></li>)}
    </ul>}
    <footer className="mt-12 text-sm text-gray-600"><details><summary>Privacy</summary>
      <p>We keep your Google account email and the samples you save. Contact: add your email here.</p></details></footer>
  </div>
}
