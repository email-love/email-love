// @email-love/cli as a library: the same tools the command line and the MCP server run.
export { BUILDER_URL, BUILDER_LINE } from './builder.js'
export { TOOLS, runTool } from './tools.js'
export { buildEmail, buildDocument, saveEmail, summarize, readSpec } from './email.js'
export { brandDesignSystem, loadDesignSystem } from './designSystem.js'
export { findComponents, describeComponents } from './components.js'
export { openInEditor } from './editorServer.js'
export { handle as handleMcpMessage, serve as serveMcp } from './mcp.js'
