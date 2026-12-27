export const stored = <T,>(key: string, fallback: T): T => { try { return JSON.parse(localStorage.getItem(key)!) ?? fallback } catch { return fallback } }
export const store = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode or full */ } }
