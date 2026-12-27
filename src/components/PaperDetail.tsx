import { useFormStatus } from 'react-dom'
import SignIn from '../features/auth/SignIn'
import { useSession } from '../features/auth/SessionProvider'
import type { Paper } from '../features/papers/types'
import Cover from './Cover'

function DownloadButton() {
  const { pending } = useFormStatus()
  return <button disabled={pending} className="min-h-12 w-full rounded-full bg-[#1a73e8] px-8 font-semibold text-white disabled:opacity-60 sm:w-auto">{pending ? 'Downloading…' : 'Download PDF'}</button>
}

export default function PaperDetail({ paper, onDownload }: { paper: Paper; onDownload: (p: Paper) => Promise<void> }) {
  const session = useSession()
  return (
      <article className="grid gap-8 sm:grid-cols-[220px_1fr]">
        <div className="mx-auto w-44 sm:w-full"><Cover p={paper} /></div>
        <div>
          <button className="min-h-11 text-sm font-semibold text-[#1a73e8]" onClick={() => { location.hash = '' }}>Back to shelf</button>
          <h1 className="text-3xl font-bold">{paper.title}</h1>
          <p className="mb-5 mt-1 text-gray-600">{paper.subject}, {paper.grade}. Free sample.</p>
          {session ? <form action={() => onDownload(paper)}><DownloadButton /></form>
            : <><p className="mb-2 text-sm">Sign in to download this paper.</p><SignIn /></>}
          <h2 className="mb-2 mt-8 text-lg font-bold">Preview</h2>
          <p className="max-w-prose whitespace-pre-line rounded-lg border border-gray-200 p-5 leading-relaxed">{paper.preview}</p>
        </div>
      </article>
  )
}
