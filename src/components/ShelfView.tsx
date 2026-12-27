import type { Shelf } from '../features/papers/useShelf'
import Cover from './Cover'

const chip = (on: boolean) => `min-h-11 whitespace-nowrap rounded-full border px-5 text-sm font-medium ${on ? 'border-[#e8f0fe] bg-[#e8f0fe] text-[#174ea6]' : 'border-gray-300 hover:bg-gray-50'}`
const grid = 'grid grid-cols-2 content-start gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4'

export default function ShelfView({ shelf, saved, loading }: { shelf: Shelf; saved: string[]; loading: boolean }) {
  const { mine, curriculum, grade, series, grades, seriesList, browsing, shown, dispatch } = shelf
  return <>
        <h1 className="text-2xl font-bold">{mine ? 'My library' : 'Practice papers'}</h1>
        <p className="mb-5 text-gray-600">{mine ? 'Saved papers you can open without internet.' : 'Preview a paper, then download it free.'}</p>
        <nav className="mb-4 flex gap-2">
          <button className={chip(!mine)} onClick={() => dispatch({ type: 'mine', value: false })}>Papers</button>
          <button className={chip(mine)} onClick={() => dispatch({ type: 'mine', value: true })}>My library</button>
        </nav>
        {browsing && <div className="mb-6 flex flex-wrap gap-3">
          <div className="flex rounded-xl bg-[#f1f3f4] p-1" role="group" aria-label="Curriculum">
            {(['CBC', '8-4-4'] as const).map(c => <button key={c} aria-pressed={curriculum === c} onClick={() => dispatch({ type: 'curriculum', value: c })}
              className={`min-h-11 rounded-lg px-5 text-sm font-semibold ${curriculum === c ? 'bg-white shadow-sm' : 'text-gray-600'}`}>{c}</button>)}
          </div>
          <select aria-label="Class" className="min-h-12 rounded-xl border border-gray-300 bg-white px-4" value={grade} onChange={e => { dispatch({ type: 'grade', value: e.target.value }) }}>
            <option value="All">All classes</option>{grades.map(g => <option key={g}>{g}</option>)}
          </select>
          <select aria-label="Series" className="min-h-12 rounded-xl border border-gray-300 bg-white px-4 md:hidden" value={series} onChange={e => dispatch({ type: 'series', value: e.target.value })}>
            {seriesList.map(x => <option key={x} value={x}>{x === 'All' ? 'All series' : x}</option>)}
          </select>
        </div>}
        <div className={browsing ? 'grid gap-6 md:grid-cols-[220px_1fr]' : ''}>
          {browsing && <aside className="hidden self-start rounded-xl border border-gray-200 p-3 md:block">
            <h2 className="px-3 py-2 font-bold">Series</h2>
            {seriesList.map(x => <button key={x} aria-pressed={series === x} onClick={() => dispatch({ type: 'series', value: x })}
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
  </>
}
