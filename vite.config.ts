import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'
import redirects from './src/data/redirects.json' with { type: 'json' }
import { inviteApiBase, renderInviteOgFromCode } from './src/lib/invite-og-load.mjs'

function inviteOg(): Plugin {
  const root = path.resolve(import.meta.dirname)
  const apply: Connect.NextHandleFunction = (req, res, next) => {
    const pathname = (req.url ?? '').split('?')[0]
    const match = pathname.match(/^\/og\/i\/([^/]+)\.jpg$/)
    if (!match) {
      next()
      return
    }
    void renderInviteOgFromCode({
      code: decodeURIComponent(match[1]),
      apiBase: inviteApiBase(true),
      readCover: async (id: string) => {
        const webp = path.join(root, 'public/covers', `${id}.webp`)
        const jpg = path.join(root, 'public/covers', `${id}.jpg`)
        if (fs.existsSync(webp)) return fs.readFileSync(webp)
        return fs.readFileSync(jpg)
      },
      readFont: async (file: string) => fs.readFileSync(path.join(root, 'public/og-fonts', file)),
    }).then((jpeg: Buffer | null) => {
      if (!jpeg) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('Invitation not found.')
        return
      }
      res.writeHead(200, { 'content-type': 'image/jpeg', 'cache-control': 'no-store' })
      res.end(jpeg)
    }).catch(() => {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
      res.end('Could not make the share image.')
    })
  }
  return {
    name: 'invite-og',
    configureServer(server) {
      server.middlewares.use(apply)
    },
    configurePreviewServer(server) {
      server.middlewares.use(apply)
    },
  }
}

function seoRedirects(): Plugin {
  const map = redirects as Record<string, string>
  const apply: Connect.NextHandleFunction = (req, res, next) => {
    const [path, query] = (req.url ?? '').split('?')
    const bare = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path
    const dest = map[bare] ?? (bare.startsWith('/c/') ? '/occasions' : undefined)
    if (bare.startsWith('/template/') && query) {
      const params = new URLSearchParams(query)
      if (params.has('event')) {
        params.delete('event')
        const rest = params.toString()
        const location = rest ? `${bare}?${rest}` : bare
        const current = `${path}${query ? `?${query}` : ''}`
        if (location !== current && location !== `${bare}?${query}`) {
          res.writeHead(301, { Location: location })
          res.end()
          return
        }
      }
    }
    if (!dest || dest === bare) {
      next()
      return
    }
    const location = query ? `${dest}?${query}` : dest
    res.writeHead(301, { Location: location })
    res.end()
  }
  return {
    name: 'seo-redirects',
    configureServer(server) {
      server.middlewares.use(apply)
    },
    configurePreviewServer(server) {
      server.middlewares.use(apply)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [inviteOg(), seoRedirects(), react()],
  server: {
    proxy: {
      "/api": "http://127.0.0.1:4010",
      "/media": "http://127.0.0.1:4010",
    },
  },
})
