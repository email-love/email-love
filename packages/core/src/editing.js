/**
 * Editing an email with no editor on screen: the changes the Builder's editor makes to a document (add, move, copy and
 * remove a section, change its fields, the subject and preview text), and a headless editor that keeps a document,
 * its undo history and who's listening.
 *
 * Each change takes a document and gives a new one; the one given is never changed. A change that finds nothing to do
 * (an id that isn't there) gives the same document back. Light: no renderer, so an editor can load it at once.
 */
import { componentLocked } from './edsComponentEditing.mjs'
import { layoutColumns } from './edsLayoutOperations.mjs'
import { newRowStyle } from './edsLayoutStyle.mjs'
import { applyDocumentOps } from './edsDocumentOps.mjs'

const clone = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value))
const at = (doc, id) => (doc?.blocks || []).findIndex(block => block.id === id)
const within = (value, length) => Math.max(0, Math.min(length, value))

/** A new section's id: unique enough within one email. */
export const newBlockId = () => `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

/**
 * A new section for `component` (a design system's component: key, version, fields, editing): its layout columns
 * with their starting content, and a layout row's transparent style. A locked component starts with no fields of its
 * own: everything comes from the component.
 */
export function newBlock(component, id = newBlockId()) {
  const fields = componentLocked(component) ? {} : {
    ...Object.fromEntries(layoutColumns(component).map(column => [column.key, column.field?.starting_content === true ? clone(column.field.default) : []])),
    // A new row starts transparent, as Beefree's do: the email's Content background shows through.
    ...(component.localLayoutSupported === true ? { layout_style: newRowStyle() } : {}),
  }
  return { id, component: component.key, version: component.version, fields }
}

/** `block` put in at `index` (the end when there's none). */
export function insertBlock(doc, block, index = null) {
  const blocks = [...(doc.blocks || [])]
  blocks.splice(index === null || index === undefined ? blocks.length : within(index, blocks.length), 0, clone(block))
  return { ...doc, blocks }
}

/** The section `id` moved `delta` places (−1 up, +1 down), staying in the email. */
export function moveBlock(doc, id, delta) {
  const i = at(doc, id)
  return i < 0 ? doc : moveBlockTo(doc, id, i + delta)
}

/** The section `id` moved to `index`. */
export function moveBlockTo(doc, id, index) {
  const i = at(doc, id)
  if (i < 0) return doc
  const blocks = [...doc.blocks]
  const [block] = blocks.splice(i, 1)
  blocks.splice(within(index, blocks.length), 0, block)
  return { ...doc, blocks }
}

/** A copy of the section `id` just after it, with the id `copyId`. */
export function duplicateBlock(doc, id, copyId = newBlockId()) {
  const i = at(doc, id)
  if (i < 0) return doc
  const blocks = [...doc.blocks]
  blocks.splice(i + 1, 0, { ...clone(blocks[i]), id: copyId })
  return { ...doc, blocks }
}

/** The email without the section `id`. */
export function removeBlock(doc, id) {
  return at(doc, id) < 0 ? doc : { ...doc, blocks: doc.blocks.filter(block => block.id !== id) }
}

/** The section `id` with its fields changed: `fields` laid over what it has (a field given as undefined is removed). */
export function setBlockFields(doc, id, fields) {
  const i = at(doc, id)
  if (i < 0) return doc
  const blocks = [...doc.blocks]
  const next = { ...blocks[i].fields, ...clone(fields) }
  for (const [key, value] of Object.entries(fields || {})) if (value === undefined) delete next[key]
  blocks[i] = { ...blocks[i], fields: next }
  return { ...doc, blocks }
}

/** The subject and preview text: whichever is given. */
export function setMeta(doc, { subject, preheader } = {}) {
  return { ...doc, ...(subject !== undefined ? { subject: String(subject) } : {}), ...(preheader !== undefined ? { preheader: String(preheader) } : {}) }
}

/**
 * A headless editor: a document, its undo history and listeners, as the Builder's editor keeps them. Every change is
 * an undo step, except that changes with the same `key` within `mergeWithin` ms (typing in one field) are one step.
 * At most `historyLimit` steps are kept.
 *
 *   const editor = createEditor({ document })
 *   editor.insert(component); editor.setFields(id, { title: 'Hello' }); editor.undo()
 *   editor.select(id)             // which section is selected: editor.selected
 *   editor.subscribe(doc => …)   // after every change, undo, redo and selection; returns the way to stop
 */
export function createEditor({ document, historyLimit = 100, mergeWithin = 1000, now = Date.now } = {}) {
  let doc = clone(document) || { subject: '', preheader: '', blocks: [] }
  // History steps are { doc, seq }: seq is how many teammates' edits (receive) the step had seen, so going back to it
  // brings those edits along instead of undoing them.
  let past = [], future = [], lastKey = null, lastAt = 0, selected = null
  let seq = 0, remote = []
  const listeners = new Set()
  const tell = (meta = {}) => { for (const listener of listeners) listener(doc, meta) }
  const rebase = entry => remote.filter(batch => batch.seq > entry.seq).reduce((d, batch) => applyDocumentOps(d, batch.ops).document, entry.doc)
  const prune = () => {
    const oldest = Math.min(seq, ...past.map(entry => entry.seq), ...future.map(entry => entry.seq))
    remote = remote.filter(batch => batch.seq > oldest)
  }

  /** Any change: `change(document)` gives the next document (the same one for no change). */
  function apply(change, key = null) {
    const next = change(doc)
    if (next === doc) return doc
    const time = now()
    if (!(key && key === lastKey && time - lastAt < mergeWithin)) {
      past.push({ doc, seq })
      if (past.length > historyLimit) past.shift()
    }
    future = []
    prune()
    lastKey = key
    lastAt = time
    doc = next
    tell()
    return doc
  }
  const step = (from, to) => {
    if (!from.length) return doc
    to.push({ doc, seq })
    doc = rebase(from.pop())
    lastKey = null
    tell()
    return doc
  }

  return {
    get document() { return doc },
    /** The selected section's id, or null: also once that section is gone (removed, or undone away). */
    get selected() { return at(doc, selected) < 0 ? null : selected },
    /** Select the section `id` (null for none). An id that isn't in the email changes nothing. Never an undo step. */
    select(id) {
      const next = id ?? null
      if (next === this.selected || (next !== null && at(doc, next) < 0)) return
      selected = next
      tell()
    },
    get canUndo() { return past.length > 0 },
    get canRedo() { return future.length > 0 },
    apply,
    /** A new section for `component`, at `index` (the end when there's none): its id. */
    insert(component, index = null, id = newBlockId()) { apply(d => insertBlock(d, newBlock(component, id), index)); return id },
    move: (id, delta) => apply(d => moveBlock(d, id, delta)),
    moveTo: (id, index) => apply(d => moveBlockTo(d, id, index)),
    /** A copy of the section `id` just after it: the copy's id. */
    duplicate(id, copyId = newBlockId()) { apply(d => duplicateBlock(d, id, copyId)); return copyId },
    remove: id => apply(d => removeBlock(d, id)),
    setFields: (id, fields, key = `fields:${id}`) => apply(d => setBlockFields(d, id, fields), key),
    setMeta: (meta, key = 'meta') => apply(d => setMeta(d, meta), key),
    undo: () => step(past, future),
    redo: () => step(future, past),
    /** A teammate's edit (documentOps, edsDocumentOps.mjs) made where you are: not an undo step of yours, and kept when
     * you undo or redo your own. Listeners hear it with { remote: true }. */
    receive(ops) {
      if (!Array.isArray(ops) || !ops.length) return doc
      const next = applyDocumentOps(doc, ops).document
      seq += 1
      remote.push({ seq, ops })
      prune()
      doc = next
      tell({ remote: true })
      return doc
    },
    /** The email as it is now somewhere else (opened again after a drop): undo starts over from here. */
    reset(document) {
      doc = clone(document) || { subject: '', preheader: '', blocks: [] }
      past = []; future = []; remote = []; lastKey = null
      tell({ remote: true })
      return doc
    },
    /** listener(document, { remote }) after every change: remote for a teammate's edit (receive, reset). */
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
  }
}
