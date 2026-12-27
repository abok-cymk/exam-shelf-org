import type { Paper } from '../features/papers/types'
const colors: Record<string, string> = { Mathematics: '#174ea6', English: '#a50e0e', Kiswahili: '#0d652d', Chemistry: '#681da8', Biology: '#00695c', Physics: '#8a4600' }

export default function Cover({ p }: { p: Paper }) {
  return <div className="w-full rounded-r-lg rounded-l-sm border-l-10 border-black/30 p-3 pt-8 shadow-md"
    style={{ aspectRatio: '3 / 4', background: colors[p.subject] ?? '#3c4043' }}>
    <div className="rounded bg-white px-3 py-3 text-left text-[#202124]">
      <span className="block font-bold leading-tight wrap-break-word">{p.subject}</span>
      <span className="mt-2 block border-t border-gray-300 pt-1 text-sm">{p.grade}</span>
    </div>
  </div>
}
