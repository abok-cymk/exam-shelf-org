import { useDeferredValue, useMemo, useReducer } from 'react'
import { createSearch } from './search'
import { curriculumOf, seriesOf, type Curriculum, type Paper } from './types'

const initial = { query: '', curriculum: null as Curriculum | null, grade: 'All', series: 'All', mine: false }
type Action = { type: 'query' | 'grade' | 'series'; value: string } | { type: 'curriculum'; value: Curriculum } | { type: 'mine'; value: boolean }
function reducer(s: typeof initial, a: Action): typeof initial {
  switch (a.type) {
    case 'curriculum': return { ...s, curriculum: a.value, grade: 'All', series: 'All' }
    case 'grade': return { ...s, grade: a.value, series: 'All' }
    default: return { ...s, [a.type]: a.value }
  }
}

export function useShelf(papers: Paper[], saved: string[]) {
  const [state, dispatch] = useReducer(reducer, initial)
  const search = useMemo(() => createSearch(papers), [papers])
  const query = useDeferredValue(state.query) // typing stays responsive
  const curriculum = state.curriculum ?? (papers[0] ? curriculumOf(papers[0]) : 'CBC')
  const inCurriculum = papers.filter(p => curriculumOf(p) === curriculum)
  const grades = [...new Set(inCurriculum.map(p => p.grade))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  const inClass = inCurriculum.filter(p => state.grade === 'All' || p.grade === state.grade)
  const seriesList = ['All', ...new Set(inClass.map(seriesOf))]
  const browsing = !state.mine && !query.trim()
  const shown = browsing ? inClass.filter(p => state.series === 'All' || seriesOf(p) === state.series)
    : search(query).filter(p => !state.mine || saved.includes(p.id))
  return { ...state, dispatch, curriculum, grades, seriesList, browsing, shown }
}
export type Shelf = ReturnType<typeof useShelf>
