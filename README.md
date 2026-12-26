# Exam Shelf (free samples)

## 1. Run it (works in demo mode with no keys)
    pnpm add react react-dom @supabase/supabase-js @fontsource-variable/figtree
    pnpm add -D vite @vitejs/plugin-react typescript @types/react @types/react-dom tailwindcss @tailwindcss/vite vite-plugin-pwa
    pnpm dev
If pnpm asks about build scripts, run `pnpm approve-builds`.

## 2. Supabase
1. Create a project, then run `supabase/schema.sql` in the SQL Editor.
2. Copy `.env.example` to `.env.local`; add the project URL and publishable key. Never use the secret key here.
3. Upload PDFs to the `samples` bucket. Add a row per paper in `papers`; `file_path` is the file name; tick `published`.

## 3. Google sign-in
1. In Google Cloud, create an OAuth client of type Web application.
2. Add the callback URL shown in Supabase (Authentication > Providers > Google) as an authorised redirect URI.
3. Paste the client ID and secret into that Supabase screen.
4. Under Supabase URL Configuration, add http://localhost:5173 and your live address.

## 4. Deploy on Cloudflare Pages
Connect the GitHub repo. Build command `pnpm build`, output `dist`, and add the two VITE_ variables.
Commit `pnpm-lock.yaml`.

## Test offline
    pnpm build && pnpm preview
