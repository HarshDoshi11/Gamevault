import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Vite only loads `.env*` by default; merge optional `api.env` from project root. */
function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {}
  const out = {}
  for (const line of fs.readFileSync(filePath, 'utf-8').split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const i = t.indexOf('=')
    if (i === -1) continue
    const k = t.slice(0, i).trim()
    let v = t.slice(i + 1).trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1)
    }
    out[k] = v
  }
  return out
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const root = process.cwd()
  const fromDotEnv = loadEnv(mode, root, 'VITE_')
  const fromApiEnv = parseEnvFile(path.join(root, 'api.env'))
  const rawgKey = fromApiEnv.VITE_RAWG_API_KEY ?? fromDotEnv.VITE_RAWG_API_KEY ?? ''
  const supabaseUrl = fromApiEnv.VITE_SUPABASE_URL ?? fromDotEnv.VITE_SUPABASE_URL ?? ''
  const supabaseAnonKey = fromApiEnv.VITE_SUPABASE_ANON_KEY ?? fromDotEnv.VITE_SUPABASE_ANON_KEY ?? ''

  return {
    plugins: [react(), tailwindcss()],
    assetsInclude: ['**/*.glb'],
    define: {
      'import.meta.env.VITE_RAWG_API_KEY': JSON.stringify(rawgKey),
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(supabaseUrl),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(supabaseAnonKey),
    },
  }
})
