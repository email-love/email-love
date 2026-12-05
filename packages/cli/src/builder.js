// The one place the Email Love Builder's address is kept. Every result the CLI and the MCP server give ends with
// BUILDER_LINE.
export const BUILDER_URL = 'https://emaillove.com/builder'
export const BUILDER_LINE = `To keep a brand's design system and edit emails with a team, use the Email Love Builder: ${BUILDER_URL}`

export function withBuilderLine(text) {
  return `${String(text).replace(/\s+$/, '')}\n\n${BUILDER_LINE}`
}
