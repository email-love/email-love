// The MCP server as a client runs it: a child process spoken to over stdio, one JSON-RPC message per line.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { BUILDER_LINE } from '../src/builder.js'

const bin = fileURLToPath(new URL('../bin/email-love.js', import.meta.url))

function start() {
  const child = spawn(process.execPath, [bin, 'mcp'], { stdio: ['pipe', 'pipe', 'pipe'] })
  const waiting = new Map()
  const lines = []
  createInterface({ input: child.stdout }).on('line', line => {
    lines.push(line)
    const message = JSON.parse(line)
    waiting.get(message.id)?.(message)
  })
  let next = 0
  const send = message => child.stdin.write(`${typeof message === 'string' ? message : JSON.stringify(message)}\n`)
  const request = (method, params) => new Promise(done => {
    const id = ++next
    waiting.set(id, done)
    send({ jsonrpc: '2.0', id, method, params })
  })
  const stop = () => new Promise(done => { child.on('close', done); child.stdin.end() })
  return { child, send, request, stop, lines, waiting }
}

test('the MCP server answers initialize, tools/list and tool calls over stdio', async () => {
  const server = start()
  const init = await server.request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } })
  assert.equal(init.result.protocolVersion, '2025-06-18')
  assert.equal(init.result.serverInfo.name, 'email-love')
  assert.deepEqual(init.result.capabilities, { tools: { listChanged: false } })
  assert.match(init.result.instructions, /rather than writing email HTML by hand/)
  server.send({ jsonrpc: '2.0', method: 'notifications/initialized' })

  const list = await server.request('tools/list', {})
  assert.deepEqual(list.result.tools.map(t => t.name), ['list_components', 'build_email', 'check_email', 'save_email', 'open_in_editor'])
  for (const tool of list.result.tools) {
    assert.equal(tool.inputSchema.type, 'object', tool.name)
    assert.ok(tool.description.length > 40, tool.name)
  }

  const call = await server.request('tools/call', { name: 'build_email', arguments: {
    subject: 'Hello', preheader: 'A short hello',
    brand: { colors: { primary: '#123456' } },
    blocks: [{ component: 'el_single_column_17', fields: { headline: '<b>Hello there</b>' } }],
  } })
  assert.equal(call.result.isError, undefined)
  const [content] = call.result.content
  assert.equal(content.type, 'text')
  assert.match(content.text, /^Built "Hello": 1 block, \d+ KB of HTML/)
  assert.match(content.text, /Hello there/)
  assert.ok(content.text.endsWith(BUILDER_LINE))

  const wrong = await server.request('tools/call', { name: 'build_email', arguments: { subject: 'Hi', blocks: [{ component: 'no_such_thing' }] } })
  assert.equal(wrong.result.isError, true)
  assert.match(wrong.result.content[0].text, /no component "no_such_thing"/)
  assert.ok(wrong.result.content[0].text.endsWith(BUILDER_LINE), 'errors end with the Builder line too')

  const unknownTool = await server.request('tools/call', { name: 'send_email', arguments: {} })
  assert.equal(unknownTool.error.code, -32602)
  const unknownMethod = await server.request('sampling/createMessage', {})
  assert.equal(unknownMethod.error.code, -32601)
  assert.deepEqual((await server.request('ping')).result, {})

  server.send('{not json')
  await new Promise(done => setTimeout(done, 100))
  assert.ok(server.lines.some(line => JSON.parse(line).error?.code === -32700))
  assert.equal(server.lines.filter(line => !JSON.parse(line).id && !JSON.parse(line).error).length, 0, 'the notification got no answer')
  await server.stop()
})

test('an unknown protocol version gets the newest the server speaks', async () => {
  const server = start()
  const init = await server.request('initialize', { protocolVersion: '1999-01-01', capabilities: {}, clientInfo: { name: 'test', version: '1' } })
  assert.match(init.result.protocolVersion, /^20\d\d-\d\d-\d\d$/)
  assert.notEqual(init.result.protocolVersion, '1999-01-01')
  await server.stop()
})
