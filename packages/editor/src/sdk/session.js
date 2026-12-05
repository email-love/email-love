/**
 * An editing session: one email, opened from and saved to the app the editor is in. The app keeps its own emails and
 * pictures; nothing is sent anywhere else.
 *
 *   const session = createEditorSession({
 *     designSystem,
 *     email: {
 *       open: async () => document, save: async document => {},
 *       startFrom: document,                                  // when nothing is saved yet
 *     },
 *     images: { upload: async file => ({ url, alt }) },
 *     assetBase,                                            // where you serve the starter's pictures; default Email Love's app
 *   })
 *   await session.ready
 *   session.editor.insert(component)                           // Core's headless editor (@email-love/core/editing)
 *   session.subscribe(({ status }) => …)
 *
 * Saving is as the Builder's: two seconds after the last change, one save at a time, the newest draft last, and a save
 * that fails is tried again before the status says so. Nothing is ever saved over an email that couldn't be opened.
 */
import { createEditor } from '../../../core/src/editing.js'
import { cleanDocument } from '../../../core/src/document.js'
import { isSafeLink } from '../../../core/src/edsLinkTags.mjs'
import { documentOps, applyDocumentOps, cleanLiveOps } from '../../../core/src/edsDocumentOps.mjs'

export const AUTOSAVE_AFTER = 2000
export const RETRY_AFTER = [1000, 3000, 8000]
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp']
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024

const EMPTY = { subject: '', preheader: '', blocks: [] }
const clone = value => JSON.parse(JSON.stringify(value))
const later = ms => new Promise(resolve => setTimeout(resolve, ms))
const problem = (code, message) => Object.assign(new Error(message), { code })

export function createEditorSession({ designSystem, email = {}, images = {}, assetBase, autosaveAfter = AUTOSAVE_AFTER, retryAfter = RETRY_AFTER, sleep = later } = {}) {
  const listeners = new Set()
  let editor = null, stopListening = null, closed = false
  let status = 'loading', error = null
  // savedDoc: the email as the app has it (as far as this tab knows); savedAs: the same, written out. saves: how many
  // saves have gone through, for co-editing to tell teammates (they catch up from the app's storage).
  let savedAs = null, savedDoc = null, saves = 0, loading = null, saving = null, timer = null

  const state = () => ({ status, error, document: editor?.document ?? null, saves })
  function set(next, problem = null) {
    if (status === next && error === problem) return
    status = next
    error = problem
    for (const listener of listeners) listener(state())
  }
  // Written out with its keys in order, so the same email is the same text however its keys arrived (a teammate's edit
  // adds a key at the end; the app's copy may have it elsewhere).
  const written = (document = editor.document) => JSON.stringify(document, (key, value) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map(name => [name, value[name]])) : value)
  const dirty = () => !!editor && written() !== savedAs
  const open = () => { if (closed) throw problem('SESSION_CLOSED', 'The editing session has ended.') }

  /** Opens the email. One that fails can be tried again: until it opens there's nothing to edit, and nothing is saved. */
  function load() {
    loading ||= openEmail().finally(() => { loading = null })
    return loading
  }
  async function openEmail() {
    await null // `session` is there before anything answers
    open()
    if (editor) return session
    set('loading')
    try {
      const saved = email.open ? await email.open() : null
      open()
      const document = cleanDocument(clone(saved ?? email.startFrom ?? EMPTY))
      editor = createEditor({ document })
      // An email with nothing saved yet is saved the first time it's changed, not on opening.
      savedAs = written()
      savedDoc = clone(editor.document)
      stopListening = editor.subscribe(changed)
      set('saved')
      return session
    } catch (cause) {
      if (!closed) set('load-failed', cause)
      throw cause
    }
  }

  function changed() {
    if (closed) return
    if (!dirty()) { clearTimeout(timer); if (!saving) set('saved'); return }
    if (!saving) set('unsaved')
    schedule()
  }
  function schedule() {
    clearTimeout(timer)
    if (closed || !email.save || autosaveAfter === null) return
    timer = setTimeout(() => { save().catch(() => {}) }, autosaveAfter)
  }

  // One draft, sent until the app takes it: the same draft each time, whatever is typed meanwhile.
  async function send(document) {
    for (let attempt = 0; ; attempt++) {
      try { return await email.save(clone(document)) } catch (cause) {
        if (closed || cause?.retry === false || attempt >= retryAfter.length) throw cause
        await sleep(retryAfter[attempt])
        if (closed) throw problem('SESSION_CLOSED', 'The editing session ended before this was saved.')
      }
    }
  }

  async function sendAll() {
    let sent = false
    while (dirty()) {
      const document = editor.document, as = written()
      set('saving')
      await send(document)
      savedAs = as
      savedDoc = clone(document)
      sent = true
      if (closed) return
    }
    clearTimeout(timer)
    if (sent) saves += 1
    set('saved')
  }

  /** A teammate's live edit (co-editing): shown, and counted as saved here, because it's theirs to save. Edits that
   * aren't the documentOps shapes are refused (false); they arrive when the teammate saves (refresh). */
  function receive(ops) {
    if (closed || !editor) return false
    const clean = cleanLiveOps(ops)
    if (!clean) return false
    savedDoc = applyDocumentOps(savedDoc, clean).document
    savedAs = written(savedDoc)
    editor.receive(clean)
    return true
  }

  /** The email opened again from the app (after a drop, or a teammate's save), with this person's unsaved edits on top.
   * Answers what changed here: the documentOps applied ([] for nothing), 'reset' when the email was replaced whole, or
   * false when it wasn't opened or this person's edits can't be replayed (their next save then carries the whole email). */
  async function refresh() {
    if (closed || !editor || !email.open) return false
    if (saving) await saving.catch(() => {})
    const opened = await email.open()
    if (closed || !editor || !opened) return false
    const fresh = cleanDocument(clone(opened))
    const mine = documentOps(savedDoc, editor.document)
    if (mine === null) return false
    const next = mine.length ? applyDocumentOps(fresh, mine).document : fresh
    const toNext = documentOps(editor.document, next)
    savedDoc = fresh
    savedAs = written(fresh)
    if (toNext === null) { editor.reset(next); return 'reset' }
    if (toNext.length) editor.receive(toNext)
    else changed()
    return toNext
  }

  /** Saves now what isn't saved. Resolves once everything is; rejects, with the status 'save-failed', when the app won't take it. */
  function save() {
    if (closed) return Promise.reject(problem('SESSION_CLOSED', 'The editing session has ended.'))
    if (!editor) return Promise.reject(problem('NOT_OPEN', 'The email isn’t open yet.'))
    if (!email.save) return Promise.reject(problem('NO_STORAGE', 'This editor has nowhere to save: give it email.save.'))
    clearTimeout(timer)
    if (!saving) {
      // A failed save waits for the next change or the next save(): it isn't tried for ever.
      saving = sendAll().then(() => { saving = null }, cause => { saving = null; if (!closed) set('save-failed', cause); throw cause })
    }
    return saving
  }

  /** A picture into the app's own storage: { src, alt }. Throws, in words, for a file or an address the email can't use. */
  async function upload(file) {
    open()
    if (!images.upload) throw problem('NO_UPLOADS', 'This editor can’t take uploads: give it images.upload.')
    const types = images.types || IMAGE_TYPES, limit = images.maxBytes ?? MAX_IMAGE_BYTES
    if (!types.includes(file?.type)) throw problem('IMAGE_TYPE', 'Choose a PNG, JPEG, GIF or WebP image.')
    if (file.size > limit) throw problem('IMAGE_SIZE', `Choose an image under ${Math.floor(limit / (1024 * 1024))} MB.`)
    const answer = await images.upload(file)
    const url = typeof answer === 'string' ? answer : answer?.url
    if (!/^https:\/\//i.test(String(url || '')) || !isSafeLink(url, { image: true })) throw problem('IMAGE_ADDRESS', 'The image was uploaded, but its address can’t be used in an email. It must start with https://.')
    return { src: url, alt: typeof answer === 'object' && typeof answer.alt === 'string' ? answer.alt : '' }
  }

  /** What the inspector's fields use (EditorTools). notify(message) shows a person what went wrong. */
  const tools = ({ notify = () => {} } = {}) => ({
    tags: [], features: {}, pickImage: null, miseAvailable: false, hideMise: true,
    uploadFile: images.upload ? async file => {
      try { return await upload(file) } catch (cause) { notify(cause?.message || 'The image couldn’t be uploaded. Please try again.'); return null }
    } : null,
  })

  // The renderer is large: it loads the first time something asks for the email as it's sent.
  async function render() {
    if (!editor) throw problem('NOT_OPEN', 'The email isn’t open yet.')
    const { renderEmail } = await import('../../../core/src/index.js')
    return renderEmail(designSystem, editor.document, assetBase ? { assetBase } : {})
  }
  async function exported(part) {
    const result = await render()
    if (!result.ok) throw Object.assign(problem('NOT_READY', 'Fix these problems before exporting.'), { errors: result.errors })
    return result[part]
  }

  const session = {
    ready: null,
    load, save, upload, tools, receive, refresh,
    get editor() { return editor },
    get status() { return status },
    get error() { return error },
    get dirty() { return dirty() },
    get saves() { return saves },
    getJSON: () => { if (!editor) throw problem('NOT_OPEN', 'The email isn’t open yet.'); return clone(editor.document) },
    getHTML: () => exported('html'),
    getMJML: () => exported('mjml'),
    getText: async () => { const html = await exported('html'); return (await import('../../../core/src/plainText.js')).plainTextOf(html) },
    /** listener({ status, error, document }) on every change of status. Returns the way to stop. */
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    /** Ends the session, saving first what isn't saved unless `save: false`. A save that fails keeps the session open. */
    async close({ save: saveFirst = true } = {}) {
      if (closed) return
      if (saveFirst && email.save && editor && dirty()) await save()
      closed = true
      clearTimeout(timer)
      stopListening?.()
      listeners.clear()
    },
  }
  session.ready = load()
  // A failed opening is in `status`; someone who never waits for `ready` isn't sent an unhandled rejection.
  session.ready.catch(() => {})
  return session
}
