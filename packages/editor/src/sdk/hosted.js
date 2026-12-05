/**
 * @email-love/editor/hosted: the editor's uploads, test emails and AI run by Email Love (the hosted SDK plans). The editor
 * itself never calls a server; this file is the one part that does, and only when an app imports it.
 *
 *   import { EmailLoveEditor } from '@email-love/editor'
 *   import { hostedEditor } from '@email-love/editor/hosted'
 *   const hosted = hostedEditor({ getToken: () => fetch('/my-server/email-love-token').then(r => r.json()) })
 *   <EmailLoveEditor {...hosted} designSystem={…} email={…} />
 *
 * getToken asks the app's own server for an editor token (POST https://app.emaillove.com/api/sdk/v1/tokens with the
 * secret key) and returns it, as text or as { token, expiresAt }. It's asked again shortly before the token runs out,
 * and once more if Email Love says it has.
 *
 * Co-editing (Platform and up) is a separate package that isn't open source: hostedEditor({ getToken, coEditing }) with
 * coEditing from @email-love/co-editing. It's given this client, for the email's room (collabRoom, authorizeRoom).
 */
export const HOSTED_API = 'https://app.emaillove.com/api/sdk/v1'
export const HOSTED_MAX_IMAGE_BYTES = 5 * 1024 * 1024
const RENEW_BEFORE = 60 * 1000

const problem = (code, message, extra = {}) => Object.assign(new Error(message), { code, ...extra })

/** A token's claims (a JWT's middle part), or null when they can't be read. Read only: Email Love checks the token. */
export function tokenClaims(token) {
  try {
    const part = String(token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const claims = JSON.parse(atob(part.padEnd(part.length + (4 - part.length % 4) % 4, '=')))
    return claims && typeof claims === 'object' ? claims : null
  } catch { return null }
}
/** When a token runs out, from its own exp claim, or null when it can't be read. */
export function tokenExpiry(token) {
  const exp = tokenClaims(token)?.exp
  return Number.isFinite(exp) ? exp * 1000 : null
}
const ROOM = /^sdk:(live|test):[1-9]\d{0,9}:[a-f0-9]{32}$/
/** The co-editing room in a token (sdkHosting.js collabRoom), or null: the plan has no co-editing, or no email was named. */
export function tokenRoom(token) {
  const room = tokenClaims(token)?.room
  return typeof room === 'string' && ROOM.test(room) ? room : null
}

export function hostedClient({ getToken, apiBase = HOSTED_API, request = (...args) => globalThis.fetch(...args), now = () => Date.now() } = {}) {
  if (typeof getToken !== 'function') throw problem('HOSTED_GET_TOKEN', 'hostedEditor needs getToken: a function that returns an editor token from your server.')
  const base = String(apiBase).replace(/\/+$/, '')
  let held = null, asking = null, badge = true
  async function token(renew = false) {
    if (!renew && held && held.until - RENEW_BEFORE > now()) return held.token
    asking ||= Promise.resolve().then(getToken).then(answer => {
      const value = typeof answer === 'string' ? answer : answer?.token
      if (typeof value !== 'string' || !value) throw problem('HOSTED_TOKEN', 'getToken returned no editor token.')
      const until = (answer && typeof answer === 'object' && Date.parse(answer.expiresAt)) || tokenExpiry(value) || now() + RENEW_BEFORE
      held = { token: value, until }
      if (answer && typeof answer === 'object' && typeof answer.badge === 'boolean') badge = answer.badge
      return value
    }).finally(() => { asking = null })
    return asking
  }
  async function call(path, body, headers = {}) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await request(`${base}${path}`, { method: 'POST', body, headers: { ...headers, Authorization: `Bearer ${await token(attempt > 0)}` } })
      const answer = await response.json().catch(() => ({}))
      if (response.ok) return answer
      if (response.status === 401 && attempt === 0) continue // run out: ask for a new one, once
      throw problem(answer.code || 'HOSTED_FAILED', answer.error || 'Email Love couldn’t do that. Please try again.', { status: response.status })
    }
  }
  return {
    /** Whether the plan shows Powered by Email Love (the token answer's badge; Launch and up don't). It asks for a token
     * if there isn't one. Without a token, or from a server that passes on only the token itself, the badge stays. */
    async showBadge() {
      try { await token() } catch { return true }
      return badge
    },
    /** The co-editing room for this email, or null (sdkHosting.js issueToken). Asks for a token if there isn't one. */
    async collabRoom() {
      try { return tokenRoom(await token()) } catch { return null }
    },
    /** A token for the co-editing room in the editor token, for @email-love/co-editing (POST /collab/auth). */
    authorizeRoom(room) {
      return call('/collab/auth', JSON.stringify({ room }), { 'Content-Type': 'application/json' })
    },
    /** The picture on Email Love's CDN: { url, alt }. */
    async uploadImage(file) {
      const form = new FormData()
      form.append('file', file, file?.name || 'picture')
      const { url } = await call('/images', form)
      return { url, alt: '' }
    },
    /** One test email: { to, subject, html }. */
    sendTest({ to, subject, html }) {
      return call('/test-sends', JSON.stringify({ to, subject, html }), { 'Content-Type': 'application/json' })
    },
    /** AI, on the plan's AI credits: alt text for a picture (1 credit), subject lines (1), and Ask AI (a draft 1, an edit 0.5). */
    writeAltText(src, alt = '') {
      return call('/ai/alt-text', JSON.stringify({ src, alt }), { 'Content-Type': 'application/json' })
    },
    suggestSubjects({ subject = '', preheader = '', text }) {
      return call('/ai/subject-lines', JSON.stringify({ subject, preheader, text }), { 'Content-Type': 'application/json' })
    },
    assistant({ prompt, document, designSystem, selected = null, history = [] }) {
      return call('/ai/assistant', JSON.stringify({ prompt, document, designSystem, selected, history }), { 'Content-Type': 'application/json' })
    },
  }
}

/** The editor's options for hosted pictures, test emails and AI, to spread onto <EmailLoveEditor> or
 * mountEmailLoveEditor. ai: false leaves the AI buttons out. coEditing (from @email-love/co-editing) adds co-editing. */
export function hostedEditor(options = {}) {
  const client = hostedClient(options)
  return {
    images: { upload: file => client.uploadImage(file), maxBytes: HOSTED_MAX_IMAGE_BYTES },
    testSend: message => client.sendTest(message),
    hostedBadge: () => client.showBadge(),
    ...(typeof options.coEditing === 'function' ? { collab: options.coEditing(client) } : {}),
    ...(options.ai === false ? {} : { ai: {
      writeAltText: (src, alt) => client.writeAltText(src, alt),
      suggestSubjects: input => client.suggestSubjects(input),
      assistant: request => client.assistant(request),
    } }),
  }
}
