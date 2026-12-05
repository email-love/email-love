// Who is in the room, as a row of faces: shared by the Builder's editor and canvas and the SDK's editor. No sign-in,
// no API: the people come from whoever runs the room (useEmailPresence, or the SDK's co-editing).
import { useState } from 'react'
import { initials } from './commentPeople'
import { presenceColor } from './presenceColors'
import './email-presence.css'

function Avatar({ person }) {
  const [failedUrl, setFailedUrl] = useState(null)
  const label = `${person.name}${person.isSelf ? ' (you)' : ''}`
  return <span className="eds-presence-avatar" role="img" tabIndex={0} aria-label={label} title={label} style={{ backgroundColor: person.color || presenceColor(person.id) }}>
    {person.avatar && person.avatar !== failedUrl
      ? <img src={person.avatar} alt="" referrerPolicy="no-referrer" onError={() => setFailedUrl(person.avatar)} />
      : initials(person.name)}
  </span>
}

export function PresenceAvatars({ people, status, retry }) {
  if (status === 'disabled' || status === 'initial') return null
  if (status !== 'connected') {
    const pending = status === 'connecting' || status === 'reconnecting'
    return <button type="button" className="eds-presence-status" disabled={pending} onClick={retry}
      title={pending ? 'Connecting to live presence' : 'Presence is unavailable. Click to reconnect.'}
      aria-label={pending ? 'Connecting to live presence' : 'Retry live presence'}>
      <span className={pending ? 'eds-presence-dot is-pending' : 'eds-presence-dot'} />
      <span>{pending ? 'Connecting…' : 'Presence offline'}</span>
    </button>
  }
  const shown = people.slice(0, 4), extra = people.slice(4)
  return <div className="eds-presence" role="group" aria-label={`${people.length} ${people.length === 1 ? 'person' : 'people'} viewing this email`}>
    {shown.map(person => <Avatar key={person.id} person={person} />)}
    {extra.length > 0 && <span className="eds-presence-avatar eds-presence-overflow" tabIndex={0} role="img"
      title={extra.map(person => person.name).join(', ')} aria-label={`${extra.length} more: ${extra.map(person => person.name).join(', ')}`}>+{extra.length}</span>}
  </div>
}

/** A few faces, for the people in one email on the campaign canvas. */
export function PeopleStack({ people, label }) {
  if (!people?.length) return null
  const shown = people.slice(0, 3), extra = people.length - shown.length
  return <span className="eds-presence eds-presence-stack" role="group" aria-label={label || people.map(person => person.name).join(', ')}>
    {shown.map(person => <Avatar key={person.id} person={person} />)}
    {extra > 0 && <span className="eds-presence-avatar eds-presence-overflow" role="img" title={people.slice(3).map(person => person.name).join(', ')}>+{extra}</span>}
  </span>
}
