// Live presence colours: one per person in the room, for their outline, name tag, pointer and face.
// Every colour passes 4.5:1 with white text (the name tags), and 3:1 as a line on white and cream
// emails; on dark emails the outline, tag and pointer carry a white edge so they still read.
// None is the selection blue (#18A0FB), the component purple (#9747FF) or an error red, so a
// teammate never looks like your own selection, a component or a problem.
export const PRESENCE_COLORS = [
  '#4F46E5', // indigo
  '#B45309', // amber
  '#0F766E', // teal
  '#DB2777', // pink
  '#15803D', // green
  '#C026D3', // magenta
  '#4D7C0F', // olive
  '#52525B', // graphite
]

/** A person's own colour, from their user id: the same teammate looks the same in every session. */
export function presenceColor(id) {
  let hash = 0
  for (const char of String(id ?? '')) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return PRESENCE_COLORS[hash % PRESENCE_COLORS.length]
}

/**
 * Colours for everyone present at once, as a Map of id to colour. In the order people arrived
 * (`joined`: their first connection's number in the room, which every browser in it sees the
 * same, so everyone agrees), each takes their own colour, or the next free one in the palette
 * when someone already here has it. Someone arriving never changes anyone else's colour.
 * Past eight people, colours repeat.
 */
export function assignPresenceColors(people = []) {
  const arrival = value => Number.isFinite(value) ? value : Number.MAX_SAFE_INTEGER
  const order = [...people].sort((a, b) => arrival(a.joined) - arrival(b.joined) || String(a.id).localeCompare(String(b.id), undefined, { numeric: true }))
  const taken = new Set(), colors = new Map()
  for (const person of order) {
    const own = PRESENCE_COLORS.indexOf(presenceColor(person.id))
    let color = PRESENCE_COLORS[own]
    for (let step = 0; step < PRESENCE_COLORS.length; step++) {
      const next = PRESENCE_COLORS[(own + step) % PRESENCE_COLORS.length]
      if (!taken.has(next)) { color = next; break }
    }
    taken.add(color)
    colors.set(String(person.id), color)
  }
  return colors
}
