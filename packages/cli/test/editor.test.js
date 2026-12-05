// open_in_editor's local server: the page, the editor's files, React, and the email read and written back.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { request } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildEmail, saveEmail } from '../src/email.js'
import { openInEditor } from '../src/editorServer.js'

function get(url, { method = 'GET', headers = {}, body } = {}) {
  return new Promise((done, fail) => {
    const req = request(url, { method, headers }, response => {
      const chunks = []
      response.on('data', chunk => chunks.push(chunk))
      response.on('end', () => done({ status: response.statusCode, type: response.headers['content-type'], text: Buffer.concat(chunks).toString('utf8') }))
    })
    req.on('error', fail)
    req.end(body)
  })
}

test('the editor opens a saved email from this computer and saves back to it', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'email-love-editor-'))
  const built = await buildEmail({ subject: 'Edit me', preheader: 'Before', blocks: [{ component: 'el_single_column_17', fields: { headline: '<b>First words</b>' } }] })
  const files = saveEmail(built, { dir })
  const running = await openInEditor({ file: files.spec, openBrowser: false })
  try {
    assert.match(running.url, /^http:\/\/127\.0\.0\.1:\d+\/[0-9a-f]{32}\/$/)
    const page = await get(running.url)
    assert.equal(page.status, 200)
    assert.match(page.text, /"react": "\/[0-9a-f]{32}\/vendor\/react\.js"/)
    assert.match(page.text, /mountEmailLoveEditor/)
    assert.match(page.text, /https:\/\/emaillove\.com\/builder/)
    assert.doesNotMatch(page.text, /esm\.sh|unpkg|jsdelivr/, 'nothing is loaded from a CDN')

    for (const path of ['editor/index.js', 'editor/style.css', 'vendor/react.js', 'vendor/react-dom-client.js', 'vendor/react-jsx-runtime.js']) {
      const file = await get(running.url + path)
      assert.equal(file.status, 200, path)
      assert.match(file.type, path.endsWith('.css') ? /text\/css/ : /text\/javascript/, path)
    }
    assert.equal((await get(`${running.url}editor/../../package.json`)).status, 404, 'no files outside the folders')

    const email = JSON.parse((await get(`${running.url}api/email`)).text)
    assert.equal(email.subject, 'Edit me')
    const ds = JSON.parse((await get(`${running.url}api/design-system`)).text)
    assert.ok(ds.components.length > 100)

    email.preheader = 'After'
    email.blocks[0].fields.headline = '<b>New words</b>'
    const saved = await get(`${running.url}api/email`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(email) })
    assert.equal(saved.status, 200, saved.text)
    assert.equal(JSON.parse(readFileSync(files.spec, 'utf8')).preheader, 'After')
    assert.match(readFileSync(files.html, 'utf8'), /New words/)
    assert.match(readFileSync(files.text, 'utf8'), /New words/)

    const port = new URL(running.url).port
    assert.equal((await get(`http://127.0.0.1:${port}/api/email`)).status, 404, 'the token is needed')
    assert.equal((await get(`${running.url}api/email`, { headers: { host: `evil.example:${port}` } })).status, 403, 'other host names are refused')
    assert.equal((await get(`${running.url}api/email`, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: '{}' })).status, 415)
    assert.equal((await openInEditor({ file: files.spec, openBrowser: false })).url, running.url, 'the same file opens in the same editor')
  } finally {
    await running.close()
    rmSync(dir, { recursive: true })
  }
})
