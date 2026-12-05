// Opens a saved email in the open-source Email Love editor (@email-love/editor), served from this computer only.
// The page loads the editor's own files and React from this package; nothing is fetched from anywhere else except the
// fonts and pictures the email itself names. Saving in the editor writes the .email.json back and renders the .html and
// .txt beside it again.
import { createServer } from 'node:http'
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, normalize, resolve, sep } from 'node:path'
import { createRequire } from 'node:module'
import { randomBytes } from 'node:crypto'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { buildEmail, readSpec, updateSaved } from './email.js'
import { BUILDER_URL } from './builder.js'
import { UsageError } from './errors.js'

const here = dirname(fileURLToPath(import.meta.url))
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8' }
const MAX_BODY = 5 * 1024 * 1024

export function editorDist() {
  const pkg = createRequire(import.meta.url).resolve('@email-love/editor/package.json')
  const dist = join(dirname(pkg), 'dist')
  if (!existsSync(join(dist, 'index.js'))) throw new UsageError(`The editor isn't built (${dist}). Run npm run build at the repository's root.`)
  return dist
}

export function vendorDist() {
  const dist = resolve(here, '../dist/vendor')
  if (!existsSync(join(dist, 'react.js'))) throw new UsageError(`React for the editor page isn't built (${dist}). Run npm run build -w @email-love/cli.`)
  return dist
}

function page(token, name) {
  const escape = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  return readFileSync(join(here, 'editorPage.html'), 'utf8')
    .replaceAll('{{base}}', `/${token}`)
    .replaceAll('{{name}}', escape(name))
    .replaceAll('{{builder}}', BUILDER_URL)
}

function sendFile(response, root, rest) {
  const file = normalize(join(root, rest))
  if (!file.startsWith(root + sep) || !existsSync(file) || !statSync(file).isFile()) {
    response.writeHead(404).end('Not found')
    return
  }
  response.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' })
  createReadStream(file).pipe(response)
}

function readBody(request) {
  return new Promise((done, fail) => {
    const chunks = []
    let size = 0
    request.on('data', chunk => {
      size += chunk.length
      if (size > MAX_BODY) { fail(new UsageError('Too large')); request.destroy() } else chunks.push(chunk)
    })
    request.on('end', () => done(Buffer.concat(chunks).toString('utf8')))
    request.on('error', fail)
  })
}

const json = (response, status, value) => response.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(value))

/** Writes the .html and .txt beside a saved .email.json. */
export async function renderSaved(file) {
  const built = await buildEmail({ file })
  const base = file.replace(/\.email\.json$|\.json$/, '')
  writeFileSync(`${base}.html`, built.html)
  writeFileSync(`${base}.txt`, `${built.text.trim()}\n`)
  return { built, html: `${base}.html`, text: `${base}.txt` }
}

const open = new Map()

/**
 * Serves the editor for one .email.json on 127.0.0.1 and gives its address. The address carries a random token, and
 * requests for any other host name are refused, so other pages in the browser can't read or write the email.
 */
export async function openInEditor({ file, port = 0, openBrowser = true } = {}) {
  if (!file) throw new UsageError('Say which .email.json to open (save the email first).')
  file = resolve(file)
  if (!existsSync(file)) throw new UsageError(`There's no ${file}. Save the email first.`)
  if (open.has(file)) {
    const running = open.get(file)
    if (openBrowser) launchBrowser(running.url)
    return running
  }
  const spec = readSpec({ file })
  const first = await buildEmail({ file })
  const editor = editorDist()
  const vendor = vendorDist()
  const token = randomBytes(16).toString('hex')
  const name = spec.subject || 'Email'

  const server = createServer(async (request, response) => {
    try {
      const host = String(request.headers.host || '').replace(/:\d+$/, '')
      if (!['127.0.0.1', 'localhost', '[::1]'].includes(host)) { response.writeHead(403).end('Forbidden'); return }
      const path = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname)
      if (!path.startsWith(`/${token}/`)) { response.writeHead(404).end('Not found'); return }
      const rest = path.slice(token.length + 2)
      if (request.method === 'GET' && rest === '') {
        response.writeHead(200, { 'content-type': TYPES['.html'], 'cache-control': 'no-store' }).end(page(token, name))
      } else if (request.method === 'GET' && rest.startsWith('editor/')) {
        sendFile(response, editor, rest.slice('editor/'.length))
      } else if (request.method === 'GET' && rest.startsWith('vendor/')) {
        sendFile(response, vendor, rest.slice('vendor/'.length))
      } else if (request.method === 'GET' && rest === 'api/email') {
        const { document } = await buildEmail({ file })
        json(response, 200, document)
      } else if (request.method === 'GET' && rest === 'api/design-system') {
        const { designSystem } = await buildEmail({ file })
        json(response, 200, { tokens: designSystem.tokens, components: designSystem.components })
      } else if (request.method === 'POST' && rest === 'api/email') {
        if (!String(request.headers['content-type'] || '').startsWith('application/json')) { response.writeHead(415).end(); return }
        const document = JSON.parse(await readBody(request))
        updateSaved(file, document, readSpec({ file }))
        const { built } = await renderSaved(file)
        json(response, 200, { ok: built.ok, problems: built.problems.filter(p => p.level !== 'info').length })
      } else {
        response.writeHead(404).end('Not found')
      }
    } catch (error) {
      json(response, error instanceof UsageError || error instanceof SyntaxError ? 400 : 500, { error: error.message })
    }
  })
  await new Promise((done, fail) => server.once('error', fail).listen(port, '127.0.0.1', done))
  const url = `http://127.0.0.1:${server.address().port}/${token}/`
  const running = {
    url, file, built: first, server,
    close: () => new Promise(done => { open.delete(file); server.closeAllConnections?.(); server.close(() => done()) }),
  }
  open.set(file, running)
  if (openBrowser) launchBrowser(url)
  return running
}

export function launchBrowser(url) {
  const [command, args] = process.platform === 'darwin' ? ['open', [url]]
    : process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', url]]
      : ['xdg-open', [url]]
  try {
    const child = spawn(command, args, { stdio: 'ignore', detached: true })
    child.on('error', () => {})
    child.unref()
  } catch {}
}

export async function closeAll() {
  await Promise.all([...open.values()].map(running => running.close()))
}
