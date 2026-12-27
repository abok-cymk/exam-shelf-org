import { createRoot } from 'react-dom/client'
import '@fontsource-variable/figtree'
import './index.css'
import App from './App'
import { SessionProvider } from './features/auth/SessionProvider'
createRoot(document.getElementById('root')!).render(<SessionProvider><App /></SessionProvider>)
