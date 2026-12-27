export type Paper = { id: string; title: string; grade: string; subject: string; preview: string; file_path: string; series?: string }
export type Curriculum = 'CBC' | '8-4-4'
export const curriculumOf = (p: Paper): Curriculum => p.grade.startsWith('Form') ? '8-4-4' : 'CBC'
export const seriesOf = (p: Paper) => p.series || 'Free samples'
