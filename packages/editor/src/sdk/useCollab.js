/**
 * The editor's side of co-editing, through its `collab` option. The editor runs no co-editing of its own and talks to no
 * service for it: the option does (Email Love's, on a hosted plan with co-editing, or the app's own).
 *
 *   collab: { start({ session, presence, report }) => { select(presence), stop() } }
 *
 *   start() is called once the email is open, and stop() when it closes. presence is { blockId, editing }: the section
 *   this person has selected and whether they're typing in it, and select() gets it again each time it changes.
 *   report({ status, people }) says who is there: status 'connecting', 'connected', 'reconnecting', 'disconnected',
 *   'unavailable' or 'off', and people [{ id, name, isSelf, blockId, editing, joined }].
 *
 * Teammates' edits reach the editor through the session: session.receive(ops) for an edit as it's made,
 * session.refresh() to open the email again from the app (sdk/session.js).
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { assignPresenceColors } from '../components/eds2/editor/presenceColors.js'

const OFF = { status: 'off', people: [] }
const STATUSES = new Set(['connecting', 'connected', 'reconnecting', 'disconnected', 'unavailable', 'off'])

/** The people as the avatars show them: you first, then by name, once each, with a color each in the order they came. */
export function showPeople(list) {
  const people = new Map()
  for (const person of Array.isArray(list) ? list : []) {
    if (typeof person?.id !== 'string' && typeof person?.id !== 'number') continue
    const id = String(person.id)
    if (!id || people.has(id)) continue
    const name = typeof person.name === 'string' && person.name.trim() ? person.name.trim().slice(0, 100) : 'Teammate'
    const blockId = typeof person.blockId === 'string' && person.blockId.length <= 100 ? person.blockId : null
    people.set(id, { id, name, isSelf: person.isSelf === true, blockId, editing: person.editing === true && !!blockId, joined: Number.isFinite(person.joined) ? person.joined : undefined })
  }
  const colors = assignPresenceColors([...people.values()].map(({ id, joined }) => ({ id, joined })))
  return [...people.values()].map(({ joined, ...person }) => ({ ...person, color: colors.get(person.id) }))
    .sort((a, b) => Number(b.isSelf) - Number(a.isSelf) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id))
}

/** Teammates' selected sections, as the canvas outlines them (EditorCanvas remoteSelections). */
export const remoteSelectionsOf = (people, document) => (people || [])
  .filter(person => !person.isSelf && person.blockId && (document?.blocks || []).some(block => block.id === person.blockId))
  .map(person => ({ id: person.id, blockId: person.blockId, name: person.name, color: person.color, editing: person.editing }))

/**
 * Co-editing for as long as the session is open. Answers { status, people, retry } for the avatars: status is 'off'
 * with no collab option, and retry() stops and starts again.
 */
export function useCollab({ collab, session, selected, editing = false }) {
  const [state, setState] = useState(OFF)
  const [attempt, setAttempt] = useState(0)
  const retry = useCallback(() => setAttempt(count => count + 1), [])
  // Read once: an app that calls hostedEditor() as it renders hands over a new option each time.
  const option = useRef(collab)
  option.current ||= collab
  const presence = useRef(null)
  presence.current = { blockId: selected || null, editing: !!(editing && selected) }
  const running = useRef(null)
  const shared = JSON.stringify(presence.current)
  useEffect(() => { try { running.current?.select?.({ ...presence.current }) } catch { /* shown again on the next change */ } }, [shared])

  useEffect(() => {
    const collab = option.current
    if (typeof collab?.start !== 'function' || !session?.editor) return undefined
    let live = true
    const report = next => {
      if (!live) return
      const status = STATUSES.has(next?.status) ? next.status : 'connecting'
      setState({ status, people: status === 'connected' ? showPeople(next.people) : [] })
    }
    let started = null
    try { started = collab.start({ session, presence: { ...presence.current }, report }) } catch { report({ status: 'unavailable' }) }
    running.current = started
    return () => {
      live = false
      running.current = null
      try { started?.stop?.() } catch { /* stopped */ }
      setState(OFF)
    }
  }, [session, attempt])
  return { ...state, retry }
}
