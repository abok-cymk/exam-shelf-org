// Pure search engine: no React, no network. Easy to test or replace.
import type { Paper } from './types'
const aliases: Record<string, string> = { math: 'mathematics', maths: 'mathematics', bio: 'biology', chem: 'chemistry', phy: 'physics', swahili: 'kiswahili', eng: 'english' }
const tokens = (s: string) => s.toLowerCase().replace(/([a-z])(\d)/g, '$1 $2').match(/[a-z]+|\d+/g) ?? []

export function createSearch(papers: Paper[]) {
  const index = papers.map(paper => ({ paper, main: tokens(`${paper.subject} ${paper.grade}`), all: tokens(`${paper.title} ${paper.subject} ${paper.grade} ${paper.series ?? ''}`) }))
  return (query: string): Paper[] => {
    const terms = tokens(query).map(t => aliases[t] ?? t)
    // numbers match exactly, so "1" never matches "11"; words match by prefix
    const hit = (words: string[], t: string) => words.some(w => /\d/.test(t) ? w === t : w.startsWith(t))
    return index.filter(e => terms.every(t => hit(e.all, t)))
      .map(e => ({ paper: e.paper, score: terms.filter(t => hit(e.main, t)).length }))
      .sort((a, b) => b.score - a.score).map(e => e.paper)
  }
}
