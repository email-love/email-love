/**
 * The Email Love Editor, for an app to embed: the Builder's email editor (pages/Eds2EmailEditor.jsx) made of the same
 * parts, on the SDK's session (packages/editor-sdk), which loads, saves and uploads through the app. It reaches no
 * Builder (hooks/publicEditor.test.js). Not published.
 *
 *   <EmailLoveEditor designSystem={…} components={[…]} email={{ open, save, startFrom }} images={{ upload }}
 *     modules={['ueds_basic_text', …]} name="Spring sale" readOnly onOpen={session => {}} onChange={document => {}} onError={error => {}} />
 *
 * The frame is the Builder's: the top bar (undo, redo, save status), the icon rail on the left (Layers, Layouts, Blocks,
 * Components), the board in the middle with Desktop, Mobile preview and Dark mode preview side by side and its bottom
 * toolbar (select, hand, zoom, Fit all, images blocked, size), and the Style panel on the right (the email's settings,
 * or the selected section's). What needs Email Love's server isn't built in: test sends, AI and co-editing come only through
 * the options below (testSend, ai, collab); other emails, comments, languages, inbox previews, exports and pushes,
 * approvals and Insights aren't here.
 *
 * designSystem: without one, the Ultimate Email Design System (Core's starter). components: your own, in Core's format
 * (packages/core/FORMAT.md), added after the design system's; one that can't be used is left out and reported through
 * onError (error.code 'COMPONENT_PROBLEMS', error.problems). assetBase: where you serve the starter's pictures and the
 * carousel, accordion and social icons; Email Love's app (https://app.emaillove.com) unless you say. name: the email's
 * name over the board and in the Style panel (onNameChange(name) when it's changed there).
 * testSend: async ({ to, subject, html }) => {}, to show Send test in the top bar; the email's HTML is made here and the
 * app sends it. ai: { writeAltText, suggestSubjects, assistant }, each optional, for the AI buttons:
 *   writeAltText: async (src, alt) => ({ alt, decorative })                     "Write with AI" under a picture's alt text
 *   suggestSubjects: async ({ subject, preheader, text }) => ({ options })      "Suggest" by the subject
 *   assistant: async ({ prompt, document, designSystem, selected, history }) => ({ document, message, beforeYouSend })
 *                                                                               "Ask AI" in the top bar; its document
 *                                                                               replaces the email as one undoable change
 * collab: { start({ session, presence, report }) => { select, stop } }, for co-editing, which the editor doesn't do itself:
 *   it shows who else is there and which section each has selected, and teammates' edits arrive through the session
 *   (useCollab.js). Each browser still saves its own edits through email.save; onChange(document, { remote }) marks a
 *   teammate's.
 * @email-love/editor/hosted (hosted.js) gives images, testSend and ai that Email Love runs, on a hosted plan; co-editing
 * on a hosted plan is a separate package (hostedEditor's coEditing option).
 * designSystem, components, assetBase, email, images, collab and autosaveAfter are read once, when it opens; the callbacks
 * are always the latest.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Blocks, Columns3, Copy, Layers, Redo2, Send, Sparkles, Trash2, Undo2 } from 'lucide-react'
import EditorCanvas from '../components/eds2/editor/EditorCanvas'
import Palette from '../components/eds2/editor/Palette'
import BlockInspector from '../components/eds2/editor/BlockInspector'
import LayerBrowser from '../components/eds2/editor/LayerBrowser'
import { emailLayerActions } from '../components/eds2/editor/emailLayerActions'
import EmailSettingsPanel from '../components/eds2/editor/EmailSettingsPanel'
import { PhoneChangesSummary, phoneChanges, withoutPhoneChanges } from '../components/eds2/editor/PhoneControls'
import { ComponentIcon } from '../components/eds2/editor/componentIcon'
import PanelRail, { railTabId } from '../components/eds2/canvas/PanelRail'
import CampaignEditorCanvas from '../components/eds2/canvas/CampaignEditorCanvas'
import EmailPanel from '../components/eds2/canvas/EmailPanel'
import { decorativeLookup } from '../components/eds2/canvas/imagesBlocked'
import SaveStatus from '../components/SaveStatus'
import { EditorTools, clone } from '../components/eds2/editor/fields'
import RichTextField from '../components/eds2/studio/RichTextField'
import Feedback, { notify } from '../components/ui/Feedback'
import Dialog from '../components/ui/Dialog'
import { Button } from '../components/ui/Button'
import { PortalRoot } from '../components/ui/portalRoot'
import { layoutContentColumns, layoutPathInfo, normalizedLayoutTextStyle } from '../components/eds2/editor/layoutContent'
import { localLayoutProjection } from '../components/eds2/editor/localLayoutProjection'
import { drawsContentArea, emailContentBackground } from '../components/eds2/editor/layoutStyle'
import { projectLayoutStyles } from '../components/eds2/editor/liveLayoutStyles'
import { projectColorFields } from '../components/eds2/editor/liveColorFields'
import { projectOptionalParts } from '../components/eds2/editor/liveOptionalParts'
import { inlinePartState, inlineProjectionMatches } from '../components/eds2/editor/inlineProjection'
import { selectionAfterLayoutEdit } from '../components/eds2/editor/canvasSelection'
import { renderLocalPreview, SUPERSEDED } from '../render/localPreview'
import { useComponentPreviews } from './useComponentPreviews'
import { darkFrameHtml } from '../../../core/src/edsFrameColorScheme.mjs'
import { brandAwareDefaults } from '../../../core/src/edsDynamicBranding.mjs'
import { componentMobileLocked } from '../../../core/src/edsComponentEditing.mjs'
import { componentParts, elementOf, optionalFields, partShown, partsOff } from '../../../core/src/edsOptionalParts.mjs'
import { rowColumnOnly } from '../../../core/src/edsContent.mjs'
import { sectionStyle } from '../../../core/src/edsSectionSpace.mjs'
import { editorComponent } from '../../../core/src/localLayoutSupport.js'
import { createEditorSession } from './session.js'
import { useCollab, remoteSelectionsOf } from './useCollab.js'
import { PresenceAvatars } from '../components/eds2/editor/PresenceAvatars'
import { addComponents } from '../../../core/src/components.js'
import { changeBlock, editRow, setOptionalPart, setPart, setResponsiveStyle, setSpaceAbove } from './editorChanges'
import logoSvg from './email-love-logo.svg?raw'

// The Email Love logo, carried in the editor itself so the app it's in needn't serve it.
const LOGO = `data:image/svg+xml,${encodeURIComponent(logoSvg)}`

export const BADGE_URL = 'https://emaillove.com/?utm_source=editor-sdk&utm_medium=badge&utm_campaign=powered-by'
// The session's status as the Builder's top bar says it (SaveStatus).
const SAVE_STATUS = { saved: 'saved', saving: 'saving', unsaved: 'pending', 'save-failed': 'error' }
// The Builder's left rail (Eds2EmailEditor.jsx LIBRARY_SECTIONS), without Emails and AI chat.
const LIBRARY_SECTIONS = [
  { key: 'layers', label: 'Layers', Icon: Layers },
  { key: 'layouts', label: 'Layouts', Icon: Columns3 },
  { key: 'content', label: 'Blocks', Icon: Blocks },
  { key: 'components', label: 'Components', Icon: ComponentIcon },
]
const NONE = []
const NO_ACCOUNTS = () => NONE
const NO_UTM_DEFAULTS = {}
// Blocks that need the Builder's own connections.
const BUILDER_BLOCKS = ['zembula', 'product_feed']
const NO_DESIGN_SYSTEM = { tokens: {}, components: [] }
const STARTER_ASSET_BASE = 'https://app.emaillove.com' // as Core's starter.js; kept here so the starter itself loads only when needed
const WEIGH_AFTER = 1200

/** The Ultimate Email Design System, Core's starter, loaded when it's asked for. Its pictures are on Email Love's app unless `assetBase` says where you serve them. */
export const loadStarterDesignSystem = options => import('../../../core/src/starter.js').then(starter => starter.starterDesignSystem(options))

/** `components` added to `designSystem`, with a COMPONENT_PROBLEMS error when some couldn't be. */
export function withComponents(designSystem, components) {
  const { designSystem: ds, problems } = addComponents(designSystem, components || [])
  if (!problems.length) return { ds, error: null }
  const said = problems.map(({ component, message }) => component ? `${component}: ${message}` : message)
  const error = Object.assign(new Error(`Some components couldn’t be added: ${said.join('; ')}`), { code: 'COMPONENT_PROBLEMS', problems })
  return { ds, error }
}

export default function EmailLoveEditor({ designSystem, components, assetBase, email, images, modules = null, readOnly = false, autosaveAfter, name = '', onNameChange, onOpen, onChange, onError, testSend, ai, hostedBadge, collab }) {
  const latest = useRef({})
  latest.current = { onOpen, onChange, onError, onNameChange, testSend, ai }
  const [testing, setTesting] = useState(false)
  const [asking, setAsking] = useState(false)
  const aiHas = name => typeof ai?.[name] === 'function'
  const altOn = aiHas('writeAltText'), subjectsOn = aiHas('suggestSubjects'), assistantOn = aiHas('assistant')
  // The design system it was given, or the starter once it has loaded; then the app's own components.
  const [base, setBase] = useState(() => designSystem || null)
  const prepared = useMemo(() => base && withComponents(base, components), [base]) // eslint-disable-line react-hooks/exhaustive-deps
  // As the Builder serves a design system: each component says whether its row is one the editor draws itself.
  const ds = useMemo(() => prepared ? { ...prepared.ds, components: prepared.ds.components.map(component => editorComponent({ ...component, version: component.version || 1 })) } : NO_DESIGN_SYSTEM, [prepared])
  const [session, setSession] = useState(null)
  const [state, setState] = useState({ status: 'loading', error: null })
  const [doc, setDoc] = useState(null)
  const [preview, setPreview] = useState(null)
  const [rendering, setRendering] = useState(false)
  const [renderError, setRenderError] = useState('')
  const [weight, setWeight] = useState(null)
  const [title, setTitle] = useState(name)
  useEffect(() => { setTitle(name) }, [name])
  // Powered by Email Love shows unless the hosted plan says otherwise (sdk/hosted.js: Launch and up hide it).
  const [badge, setBadge] = useState(true)
  useEffect(() => {
    if (typeof hostedBadge !== 'function') return undefined
    let live = true
    Promise.resolve().then(hostedBadge).then(show => { if (live && show === false) setBadge(false) }, () => {})
    return () => { live = false }
  }, [hostedBadge])
  const [selected, setSelected] = useState(null)
  const [focusPath, setFocusPath] = useState(null)
  const [frameSelected, setFrameSelected] = useState(false)
  const [contentColumn, setContentColumn] = useState({ block: null, key: 'column_1' })
  const [library, setLibrary] = useState('components')
  const [showDark, setShowDark] = useState(true)
  const [dragPoint, setDragPoint] = useState(null)
  const [inlineFields, setInlineFields] = useState(NONE)
  const [typing, setTyping] = useState(false)
  const dropRef = useRef(null), layoutDropRef = useRef(null), inlineFocusRef = useRef(null), layerRevealRef = useRef(null), contentDrag = useRef(null)
  const docRef = useRef(null), rootRef = useRef(null)

  useEffect(() => {
    if (base) return undefined
    let here = true
    loadStarterDesignSystem(assetBase ? { assetBase } : undefined).then(starter => { if (here) setBase(starter) }, error => { if (here) { setState({ status: 'load-failed', error }); latest.current.onError?.(error) } })
    return () => { here = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (prepared?.error) latest.current.onError?.(prepared.error) }, [prepared])

  // One session for as long as the editor is on the page. Leaving saves what isn't saved.
  useEffect(() => {
    if (!prepared) return undefined
    const opened = createEditorSession({ designSystem: ds, email, images, assetBase, ...(autosaveAfter === undefined ? {} : { autosaveAfter }) })
    let here = true, stop = () => {}
    const stopState = opened.subscribe(next => { if (here) { setState({ status: next.status, error: next.error }); if (next.error) latest.current.onError?.(next.error) } })
    opened.ready.then(() => {
      if (!here) return
      // onChange hears teammates' edits too (co-editing), marked { remote: true }.
      stop = opened.editor.subscribe((document, meta) => { docRef.current = document; setDoc(document); latest.current.onChange?.(document, { remote: Boolean(meta?.remote) }) })
      docRef.current = opened.editor.document
      setDoc(opened.editor.document)
      setSession(opened)
      latest.current.onOpen?.(opened)
    }, () => {})
    return () => { here = false; stop(); stopState(); setSession(null); opened.close().catch(error => latest.current.onError?.(error)) }
  }, [prepared]) // eslint-disable-line react-hooks/exhaustive-deps
  // Closing the page with something not saved yet: the browser asks first.
  useEffect(() => {
    const ask = event => { if (session?.dirty && email?.save) event.preventDefault() }
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [session, email])

  // The email as it's drawn: rendered in the browser's worker, the newest draft only. The Dark mode preview is the same
  // render with its dark-mode rules switched on, as the Builder's is (darkFrameHtml).
  useEffect(() => {
    if (!doc) return undefined
    let here = true
    setRendering(true)
    const timer = setTimeout(async () => {
      try {
        const result = await renderLocalPreview({ ds, pinned: {}, document: doc })
        if (here) { setPreview({ ...result, of: doc, dark: result.html ? darkFrameHtml(result.html) : '' }); setRenderError(result.html ? '' : 'The email can’t be shown yet.'); setRendering(false) }
      } catch (error) {
        if (here && error?.code !== SUPERSEDED) { setRenderError(String(error?.message || error)); setRendering(false) }
      }
    }, 16)
    return () => { here = false; clearTimeout(timer) }
  }, [doc, ds])
  // The size on the board's toolbar: the email as it's exported, made here once the changes stop.
  useEffect(() => {
    if (!doc || !session) return undefined
    let here = true
    const timer = setTimeout(() => {
      session.getHTML().then(html => { if (here) setWeight({ bytes: new Blob([html]).size, estimate: true }) }, () => { if (here) setWeight(null) })
    }, WEIGH_AFTER)
    return () => { here = false; clearTimeout(timer) }
  }, [doc, session])

  // Co-editing (the collab option): who else is in this email and where. Their edits arrive through the session.
  const together = useCollab({ collab, session, selected, editing: typing })

  const componentPreviews = useComponentPreviews({ ds, document: doc })
  const byKey = useMemo(() => new Map(ds.components.map(component => [component.key, component])), [ds])
  const componentFor = useCallback(block => block ? byKey.get(block.component) || null : null, [byKey])
  const allowed = useMemo(() => modules ? new Set(modules) : null, [modules])
  const editor = session?.editor
  const canEdit = !!editor && !readOnly
  const canAdd = key => canEdit && (!allowed || allowed.has(key))
  const resolve = useCallback(value => brandAwareDefaults(clone(value), ds.tokens), [ds])
  const canEditField = field => canEdit && !field?.locked && !field?.componentLocked
  const capabilities = { canChangeLayout: canEdit, canEditContent: canEdit, canAddComponent: canAdd, canEditField }
  const change = (apply, key) => { if (canEdit) editor.apply(apply, key) }
  const tools = useMemo(() => session ? { ...session.tools({ notify: message => notify(message) }), RichTextInput: RichTextField,
    // The app's AI (or Email Love's, through hosted.js): a refusal is shown and the field stays as it was.
    writeAltText: altOn ? async (src, alt) => {
      try { return await latest.current.ai.writeAltText(src, alt) } catch (cause) { notify(cause?.message || 'The alt text couldn’t be written. Please try again.'); return null }
    } : null,
    suggestSubjects: subjectsOn ? async () => {
      try {
        const document = session.editor?.document || {}
        const text = await session.getText()
        return (await latest.current.ai.suggestSubjects({ subject: document.subject || '', preheader: document.preheader || '', text }))?.options || null
      } catch (cause) { notify(cause?.errors?.length ? 'Fix the problems in the email first.' : cause?.message || 'Subject lines couldn’t be suggested. Please try again.'); return null }
    } : null,
  } : { tags: NONE, features: {}, pickImage: null, uploadFile: null }, [session, altOn, subjectsOn])
  const brandColors = useMemo(() => [...new Set(Object.values(ds.tokens?.color || {}).filter(value => /^#[0-9a-f]{6}$/i.test(value)).map(value => value.toLowerCase()))], [ds])
  // What the Mobile and Dark frames show before their render catches up (Eds2EmailEditor.jsx projectPreviewStyles).
  const projectStyles = useMemo(() => (frameDocument, renderedDocument, variant) => {
    const options = { document: doc, renderedDocument, componentFor, tokens: ds.tokens, phone: variant === 'mobile', dark: variant === 'dark' }
    projectLayoutStyles(frameDocument, options)
    projectColorFields(frameDocument, options)
    projectOptionalParts(frameDocument, options)
  }, [doc, ds, componentFor])

  const index = doc ? doc.blocks.findIndex(block => block.id === selected) : -1
  const block = index < 0 ? null : doc.blocks[index]
  const component = componentFor(block)
  useEffect(() => { if (selected && index < 0) { setSelected(null); setFocusPath(null) } }, [selected, index])
  useEffect(() => { if (selected) setFrameSelected(false) }, [selected])
  const select = (id, path = null) => { setSelected(id); setFocusPath(path) }
  const row = (id, operation) => {
    if (!canEdit) return false
    const current = docRef.current.blocks.find(item => item.id === id), comp = componentFor(current)
    if (!current) return false
    const result = editRow(docRef.current, id, operation, comp, { canChangeLayout: true, canEditField, layoutWidth: ds.tokens?.layout?.width, assetBase: assetBase || STARTER_ASSET_BASE })
    if (result.error) { notify(result.error); return false }
    if (result.document === docRef.current) return undefined
    const focus = selectionAfterLayoutEdit(operation, Object.fromEntries(layoutContentColumns(comp, current.fields).map(column => [column.key, column.items])), result.fields)
    if (focus !== undefined) setFocusPath(focus)
    change(() => result.document, operation.type === 'update' || operation.type === 'style' ? `${id}:${operation.column}:${operation.index}` : null)
    return true
  }
  const addComponent = (comp, at = null) => {
    if (!canAdd(comp.key)) return
    const id = editor.insert(comp, at ?? (index < 0 ? null : index + 1))
    select(id)
  }
  const insertContent = (kind, target, expectedFields) => {
    const added = row(target.blockId, { type: 'insert', kind, column: target.column, ...(target.index === undefined ? {} : { index: target.index }), expectedFields })
    if (added) { setSelected(target.blockId); setContentColumn({ block: target.blockId, key: target.column }) }
  }
  const remove = id => { if (canEdit) { editor.remove(id); if (id === selected) select(null) } }
  const duplicate = id => { if (canEdit) select(editor.duplicate(id)) }
  const moveTo = (id, to) => { if (canEdit) editor.moveTo(id, to) }
  const update = (apply, key) => change(apply, key)
  const setField = (key, value) => change(document => changeBlock(document, selected, item => ({ ...item, fields: { ...(item.fields || {}), [key]: value } })), `${selected}:${key}`)
  const valueOf = field => block?.fields?.[field.key] !== undefined ? block.fields[field.key] : resolve(field.default)
  const problems = preview?.errors || NONE
  const fieldError = key => problems.find(item => item.block === selected && (item.field === key || item.field?.startsWith(`${key}[`) || item.field?.startsWith(`${key}.`)))?.message
  const rename = value => { setTitle(value); latest.current.onNameChange?.(value) }

  const onKeyDown = event => {
    if (!(event.metaKey || event.ctrlKey) || event.target.closest?.('input, textarea, select, [contenteditable]')) return
    const key = event.key.toLowerCase()
    if (key === 'z' || key === 'y') { event.preventDefault(); key === 'y' || event.shiftKey ? editor?.redo() : editor?.undo() }
  }

  if (state.status === 'load-failed' && !doc) return <div className="el-editor el-editor-message" role="alert"><p>This email couldn’t be opened.</p><p>{state.error?.message}</p>{badge && <Badge />}</div>
  if (!doc) return <div className="el-editor el-editor-message" role="status"><p>Opening…</p>{badge && <Badge />}</div>

  const columns = block ? layoutContentColumns(component, block.fields).map(column => ({ ...column, editable: canEditField(column.field) })) : NONE
  const focused = layoutPathInfo(focusPath)?.column
  const columnKey = columns.find(column => column.key === (focused || (contentColumn.block === selected ? contentColumn.key.split('[')[0] : 'column_1')))?.key || columns[0]?.key
  const partState = (part, rendered) => {
    const current = docRef.current.blocks.find(item => item.id === part.block)
    return inlinePartState(part, rendered, current, componentFor(current), resolve, canEditField)
  }
  const rowText = (part, rendered) => {
    const current = docRef.current.blocks.find(item => item.id === part.block), comp = componentFor(current)
    if (!canEdit || comp?.localLayoutSupported !== true || !partState(part, rendered)) return null
    const address = layoutPathInfo(part.path)
    const item = address && ['text', 'label'].includes(address.sub) && layoutContentColumns(comp, current.fields).find(column => column.key === address.column)?.items[address.index]
    return item && ['text', 'button'].includes(item.kind) ? { address, item } : null
  }
  const width = ds.tokens?.layout?.width || 600
  const background = /^#[0-9a-f]{3,8}$/i.test(ds.tokens?.color?.background || '') ? ds.tokens.color.background : '#ffffff'
  const saveStatus = readOnly || !email?.save ? null : SAVE_STATUS[state.status] || null
  const phoneList = phoneChanges(doc, item => componentFor(item)?.name || item.component, componentFor)
  const darkFrame = preview ? { state: preview.dark ? 'ready' : renderError ? 'error' : 'loading', html: preview.dark || '', document: preview.of, fieldMap: preview.fieldMap || null } : { state: 'loading', html: '' }
  const shownLibrary = LIBRARY_SECTIONS.some(section => section.key === library) ? library : 'components'

  return <PortalRoot.Provider value={rootRef}><EditorTools.Provider value={tools}>
    <div className="el-editor" ref={rootRef} onKeyDown={onKeyDown}>
      <main className="eds-prototype-editor cc-page">
        <div className="eds-prototype-shell">
          <div className="eds-prototype-toolbar">
            <header className="builder-toolbar is-canvas flex items-center justify-between gap-3 flex-wrap">
              <div className="builder-toolbar-leading">
                {badge && <><Badge />
                <span className="cc-topbar-divider" aria-hidden="true" /></>}
                <button type="button" className="cc-icon-button" onClick={() => editor?.undo()} disabled={!canEdit || !editor?.canUndo} title="Undo (Ctrl+Z)" aria-label="Undo"><Undo2 size={17} /></button>
                <button type="button" className="cc-icon-button" onClick={() => editor?.redo()} disabled={!canEdit || !editor?.canRedo} title="Redo (Ctrl+Y)" aria-label="Redo"><Redo2 size={17} /></button>
                <span className="cc-topbar-divider" aria-hidden="true" />
                {readOnly ? <span className="builder-save-status" role="status" data-state="idle">View only</span> : <SaveStatus status={saveStatus} />}
                {state.status === 'save-failed' && <button type="button" className="el-editor-retry" onClick={() => session.save().catch(() => {})}>Try again</button>}
              </div>
              <div className="flex items-center gap-3 min-w-0 builder-toolbar-title" />
              <div className="flex items-center gap-2 flex-wrap builder-toolbar-actions">
                {together.status !== 'off' && <PresenceAvatars people={together.people} retry={together.retry} status={together.status === 'connected' ? 'connected' : together.status === 'unavailable' || together.status === 'disconnected' ? 'offline' : 'connecting'} />}
                {assistantOn && canEdit && <Button onClick={() => setAsking(true)}><Sparkles size={16} aria-hidden="true" />Ask AI</Button>}
                {typeof testSend === 'function' && <Button onClick={() => setTesting(true)} disabled={!editor}><Send size={16} aria-hidden="true" />Send test</Button>}
              </div>
            </header>
          </div>
          <div className="eds-prototype-workspace cc-body">
            <aside id="email-component-library" className="cc-left cc-editor-left eds-prototype-library has-rail" aria-label="Layers, layouts, blocks and components">
              <PanelRail id="email-library" label="Left panel" items={LIBRARY_SECTIONS} value={shownLibrary} onChange={setLibrary} />
              <div className="cc-rail-panel" id="email-library-panel" role="tabpanel" aria-labelledby={railTabId('email-library', shownLibrary)}>
                <h2 className="cc-rail-title">{LIBRARY_SECTIONS.find(section => section.key === shownLibrary)?.label}</h2>
                <div className="cc-email-layers" hidden={shownLibrary !== 'layers'}>
                  <LayerBrowser blocks={doc.blocks} componentFor={componentFor} capabilities={capabilities} name={title || 'Email'}
                    active={shownLibrary === 'layers'} selected={selected} focusPath={focusPath}
                    onSelect={(id, path) => { select(id, path); setFrameSelected(id == null); if (id) layerRevealRef.current?.(id, path) }}
                    actionsFor={node => emailLayerActions(node, { blocks: doc.blocks, componentFor, capabilities, onMove: moveTo, onDuplicate: duplicate, onRemove: remove,
                      onOperation: (id, operation) => { select(id, null); row(id, operation) } })} />
                </div>
                {shownLibrary !== 'layers' && <Palette board ds={ds} componentPreviews={componentPreviews} activeTab={shownLibrary} hiddenContent={BUILDER_BLOCKS} canAdd={canAdd} onAdd={comp => addComponent(comp)} selectedKey={block?.component}
                  usage={comp => { const count = doc.blocks.filter(item => item.component === comp.key).length; return count > 1 ? `${count} in this email` : count ? 'In this email' : 'Not used' }}
                  onDrag={(comp, point) => setDragPoint(comp ? point : null)}
                  onDrop={(comp, point) => { setDragPoint(null); const at = dropRef.current?.(point); if (at !== null && at !== undefined) addComponent(comp, at) }}
                  contentTools={{ columns, column: columnKey, canDrag: canEdit,
                    onColumn: key => { setContentColumn({ block: selected, key }); setFocusPath(key) },
                    onAdd: kind => insertContent(kind, { blockId: selected, column: columnKey }, block?.fields),
                    onUnavailable: () => notify('Select an editable row and column, or drag this content into a row on the canvas.'),
                    onDragStart: () => { contentDrag.current = new Map(docRef.current.blocks.map(item => [item.id, item.fields])) },
                    onDragHover: point => layoutDropRef.current?.(point),
                    onDrop: (kind, point) => {
                      const target = layoutDropRef.current?.(point)
                      if (!target || !contentDrag.current?.has(target.blockId)) { notify('Drop content into a row. Pre-built components keep their own layout.'); return }
                      insertContent(kind, target, contentDrag.current.get(target.blockId))
                    },
                    onDragEnd: () => { contentDrag.current = null; layoutDropRef.current?.clear?.() } }} />}
              </div>
            </aside>

            <div className="eds-prototype-canvas">
              <CampaignEditorCanvas weight={weight} emails={NONE} focus={{ id: 'email', name: title || 'Untitled email', subject: doc.subject }} desktopWidth={width}
                labels={{ canvas: 'Email canvas' }} mobileHtml={preview?.html || ''} mobileDocument={preview?.of} projectStyles={projectStyles}
                darkFrame={darkFrame} showDark={showDark} onShowDark={setShowDark}
                decorative={{ mobile: decorativeLookup(doc.blocks, preview?.fieldMap), dark: decorativeLookup(doc.blocks, preview?.fieldMap) }}
                onBackgroundClick={() => { setSelected(null); setFocusPath(null); setFrameSelected(false) }}
                frameSelected={frameSelected && !selected} onSelectFrame={() => { setSelected(null); setFocusPath(null); setFrameSelected(true) }}
                renderLive={live => <EditorCanvas
                  embedded imagesBlocked={live.imagesBlocked} overlayRoot={live.overlayRoot} viewportEl={live.viewportEl} viewVersion={live.viewVersion} onFrameWheel={live.onFrameWheel} onReveal={live.onReveal}
                  tokens={ds.tokens} html={preview?.html || ''} fieldMap={preview?.fieldMap || NONE} width={width} fullWidth={false} frameColor={background} pageColor="transparent" showActions={false}
                  blocks={doc.blocks.map(item => ({ ...item, name: componentFor(item)?.name || item.component }))} selected={selected} focusPath={focusPath}
                  remoteSelections={remoteSelectionsOf(together.people, doc)} onEditingChange={setTyping}
                  localProjection={item => localLayoutProjection(item, componentFor(item), ds.tokens, normalizedLayoutTextStyle)} syncKey={ds}
                  liveStyles={(element, renderedBlock, item) => {
                    const options = { document: { blocks: [item] }, renderedDocument: { blocks: renderedBlock ? [renderedBlock] : [] }, componentFor, tokens: ds.tokens }
                    projectOptionalParts(element, options)
                    projectColorFields(element, options)
                  }}
                  contentColor={drawsContentArea(doc) ? emailContentBackground(doc) || ds.tokens?.color?.surface || '#ffffff' : null}
                  rendering={rendering} renderError={renderError} layoutPreviewCurrent={preview?.of === doc}
                  mergeTags={NONE} brandColors={brandColors} specialLinks={() => NONE} inlineFocusRef={inlineFocusRef}
                  onInlineFields={next => setInlineFields(old => JSON.stringify(old) === JSON.stringify(next) ? old : next)}
                  inlineProjectionMatches={(rendered, bindings) => { const current = docRef.current.blocks.find(item => item.id === rendered?.id); return inlineProjectionMatches(rendered, current, componentFor(current), resolve, canEditField, bindings) }}
                  getInlineState={partState}
                  onInlineInput={(part, value, rendered) => { if (partState(part, rendered)) change(document => setPart(document, part, value, componentFor(document.blocks.find(item => item.id === part.block))), `${part.block}:${part.path}`) }}
                  getInlineStyle={(part, rendered) => { const found = rowText(part, rendered); return found ? normalizedLayoutTextStyle(found.item) : null }}
                  onInlineStyle={(part, patch, rendered) => { const found = rowText(part, rendered); if (found) row(part.block, { type: 'style', column: found.address.column, index: found.address.index, patch }) }}
                  onInlineSelect={part => select(part.block, part.path)} onSelect={id => select(id)} onSelectLayer={select} onLayoutSelect={(id, column, at) => select(id, `${column}[${at}]`)}
                  partLabel={(id, path) => /^\w+$/.test(path || '') ? elementOf(componentFor(docRef.current.blocks.find(item => item.id === id)), path)?.label : undefined}
                  layerRevealRef={layerRevealRef}
                  layoutDropRef={layoutDropRef} dragPoint={dragPoint} dropRef={dropRef}
                  getLayoutFields={item => Object.fromEntries(layoutContentColumns(componentFor(item), item.fields).map(column => [column.key, column.items]))}
                  getLayoutDragSource={(id, column, at) => {
                    const current = docRef.current.blocks.find(item => item.id === id), found = current && layoutContentColumns(componentFor(current), current.fields).find(item => item.key === column)
                    return canEdit && found?.items[at] && canEditField(found.field) ? { blockId: id, column, index: at, item: found.items[at], fields: current.fields } : null
                  }}
                  canDropLayout={(source, target) => {
                    const current = docRef.current.blocks.find(item => item.id === source.blockId)
                    if (!canEdit || !current || current.fields !== source.fields) return false
                    const found = layoutContentColumns(componentFor(current), current.fields).find(item => item.key === target.column)
                    return !!found && !(found.nested && rowColumnOnly(source.item.kind)) && canEditField(found.field) && (source.column === target.column || found.items.length < 12)
                  }}
                  onLayoutOperation={row}
                  onImageFile={tools.uploadFile ? async (target, file) => { const image = target.index !== undefined && await tools.uploadFile(file); if (image?.src) row(target.blockId, { type: 'update', column: target.column, index: target.index, patch: { image: { src: image.src, alt: image.alt } } }) } : null}
                  canModify={canEdit} readOnly={!canEdit} canDuplicate={id => canAdd(docRef.current.blocks.find(item => item.id === id)?.component)}
                  onMove={moveTo} onDuplicate={duplicate} onRemove={remove} onUndo={() => editor?.undo()} onRedo={() => editor?.redo()}
                  empty="Drag a component here, or click one, to start this email." />} />
            </div>

            <div className="eds-prototype-inspector cc-right cc-editor-right">
              <nav className="cc-right-tabs" role="tablist" aria-label="Side panel">
                <button type="button" role="tab" aria-selected="true" className="is-on">Style</button>
              </nav>
              <div className="eds-inspector-body">
                {block && component ? <BlockInspector block={block} component={component} index={index} ds={ds} valueOf={valueOf} setField={setField}
                  setFields={patch => change(document => changeBlock(document, selected, item => ({ ...item, fields: { ...(item.fields || {}), ...patch } })), `${selected}:fields`)}
                  contextLabel={`${title || 'This email'} · showing in ${showDark ? 3 : 2} sizes`}
                  fieldError={fieldError} visible={field => { if (!field.visible_if) return true; const on = component.fields.find(item => item.key === field.visible_if), value = on && valueOf(on); return Array.isArray(value) ? value.length > 0 : Boolean(value) }}
                  lockedHere={field => !!field?.locked || !!field?.componentLocked} isTemplate={false} readOnly={!canEdit} onClose={() => select(null)}
                  actions={canEdit && !focusPath ? <div className="eds-inspector-actions" role="toolbar" aria-label="Selected module actions">
                    <button type="button" className="eds-tool-icon" disabled={!canAdd(block.component)} onClick={() => duplicate(selected)} aria-label="Duplicate" title="Duplicate"><Copy size={16} /></button>
                    <button type="button" className="eds-tool-icon" onClick={() => remove(selected)} aria-label="Remove" title="Remove"><Trash2 size={16} /></button>
                  </div> : null}
                  onEditCanvas={path => inlineFocusRef.current?.(selected, path)} inlineFields={inlineFields.filter(part => part.block === selected && !part.path.includes('[')).map(part => part.path)}
                  focusPath={focusPath} onClearFocus={() => setFocusPath(null)} onSelectPart={path => select(selected, path)}
                  layoutEditor={{ hide: BUILDER_BLOCKS, mobileLocked: componentMobileLocked(component), selectedItemOnly: true, canChangeLayout: canEdit, canEditField, onOperation: row, onSelectPath: path => select(selected, path), canvasDropRef: layoutDropRef }}
                  responsive={{ disabled: !canEdit || componentMobileLocked(component), onChange: value => change(document => setResponsiveStyle(document, selected, value, component), `${selected}:responsive_style`) }}
                  spaceAbove={{ value: block.spaceAbove || null, fallback: sectionStyle(ds.tokens || {}).space, first: index === 0, disabled: !canEdit, onChange: value => change(document => setSpaceAbove(document, selected, value), `${selected}:spaceAbove`) }}
                  parts={componentParts(component).length ? { fields: optionalFields(component), off: partsOff(component, block.fields), shown: field => partShown(field, block.fields, component), disabled: field => !canEditField(field),
                    onChange: (key, shown) => change(document => setOptionalPart(document, selected, key, shown, component)) } : null} />
                  : <EmailPanel name={title} onRename={rename} kindLabel="Email" status={null} doc={doc} update={update} readOnly={!canEdit}
                    mobile={phoneList.length ? <PhoneChangesSummary changes={phoneList} disabled={!canEdit} onSelect={(id, path) => select(id, path)}
                      onResetAll={() => change(document => ({ ...document, blocks: document.blocks.map(item => componentMobileLocked(componentFor(item)) ? item : withoutPhoneChanges({ ...document, blocks: [item] }, componentFor).blocks[0]) }), 'phone:reset')} /> : null}
                    moreSettings={<EmailSettingsPanel embedded basics={false} ds={ds} doc={doc} update={update} espAccounts={NO_ACCOUNTS} utmDefaults={NO_UTM_DEFAULTS} readOnly={!canEdit} />} />}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Feedback />
    </div>
    {testing && <TestEmail session={session} subject={doc?.subject || title || 'Email'} onClose={() => setTesting(false)} send={message => latest.current.testSend(message)} />}
    {asking && canEdit && <AskAi editor={editor} designSystem={prepared.ds} selected={editor.selected} onClose={() => setAsking(false)} ask={request => latest.current.ai.assistant(request)} />}
  </EditorTools.Provider></PortalRoot.Provider>
}

const TEST_TO = 'email-love-editor:test-to'
/** Send test: one address (remembered on this browser), the email's subject, and its HTML made here. */
function TestEmail({ session, subject, send, onClose }) {
  const [to, setTo] = useState(() => { try { return localStorage.getItem(TEST_TO) || '' } catch { return '' } })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const go = async event => {
    event?.preventDefault()
    const address = to.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return setError('Enter one email address.')
    setBusy(true); setError('')
    try {
      const html = await session.getHTML()
      await send({ to: address, subject, html })
      try { localStorage.setItem(TEST_TO, address) } catch { /* private browsing */ }
      notify(`Test sent to ${address}.`, 'success')
      onClose()
    } catch (cause) {
      setError(cause?.errors?.length ? 'Fix the problems in the email first.' : cause?.message || 'The test couldn’t be sent. Please try again.')
    } finally { setBusy(false) }
  }
  return <Dialog title="Send a test" onClose={onClose} footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" disabled={busy} onClick={go}>{busy ? 'Sending…' : 'Send test'}</Button></>}>
    <form onSubmit={go}>
      <label className="text-small font-semibold block">Send to
        <input className="ui-input mt-2 w-full" type="email" autoComplete="email" value={to} onChange={event => setTo(event.target.value)} placeholder="you@example.com" />
      </label>
      <p className="text-caption text-zinc-500 mt-2">Subject: [Test] {subject}</p>
      {error && <p className="text-caption text-danger mt-2" role="alert">{error}</p>}
    </form>
  </Dialog>
}

/** Ask AI: a request for the whole email, or the selected section. The answer's email replaces this one as one change,
 * so Undo takes it back; the conversation lasts while the box is open. */
function AskAi({ editor, designSystem, selected, ask, onClose }) {
  const [prompt, setPrompt] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])
  const [answer, setAnswer] = useState(null)
  const empty = !editor.document.blocks?.length
  const go = async event => {
    event?.preventDefault()
    const request = prompt.trim()
    if (!request) return setError(empty ? 'Say what the email is for.' : 'Say what to change.')
    setBusy(true); setError('')
    try {
      const result = await ask({ prompt: request, document: clone(editor.document), designSystem, selected: selected || null, history })
      if (!result?.document || !Array.isArray(result.document.blocks)) throw new Error('The AI’s answer couldn’t be used. Nothing has changed.')
      editor.apply(() => clone(result.document))
      const message = result.message || 'Done.'
      setHistory(previous => [...previous, { role: 'user', text: request }, { role: 'assistant', text: message }].slice(-8))
      setAnswer({ message, todo: Array.isArray(result.beforeYouSend) ? result.beforeYouSend.slice(0, 6) : [] })
      setPrompt('')
    } catch (cause) {
      setError(cause?.message || 'The AI couldn’t do that. Nothing has changed. Please try again.')
    } finally { setBusy(false) }
  }
  return <Dialog title="Ask AI" onClose={busy ? () => {} : onClose} footer={<><Button variant="ghost" onClick={onClose} disabled={busy}>{answer ? 'Done' : 'Cancel'}</Button><Button variant="primary" disabled={busy} onClick={go}>{busy ? 'Writing…' : empty ? 'Write the email' : 'Change the email'}</Button></>}>
    <form onSubmit={go}>
      {answer && <div className="mb-3" role="status">
        <p className="text-small">{answer.message}</p>
        {answer.todo.length > 0 && <><p className="text-caption font-semibold mt-2">Before you send</p>
          <ul className="text-caption list-disc pl-5 mt-1">{answer.todo.map((item, i) => <li key={i}>{typeof item === 'string' ? item : item?.text || ''}</li>)}</ul></>}
        <p className="text-caption text-zinc-500 mt-2">Undo takes the change back.</p>
      </div>}
      <label className="text-small font-semibold block">{empty ? 'What is the email for?' : selected ? 'What should change in the selected section?' : 'What should change?'}
        <textarea className="ui-input mt-2 w-full" rows={4} maxLength={4000} value={prompt} disabled={busy} onChange={event => setPrompt(event.target.value)}
          placeholder={empty ? 'A winter sale: 30% off boots until Sunday, for people who bought from us last year.' : 'Make the headline shorter and the button say Shop boots.'} />
      </label>
      {error && <p className="text-caption text-danger mt-2" role="alert">{error}</p>}
    </form>
  </Dialog>
}

function Badge() {
  return <a className="el-editor-badge" href={BADGE_URL} target="_blank" rel="noopener" title="Email Love: the email editor in this app">
    <img src={LOGO} alt="" width="20" height="20" />
    <span className="el-editor-badge-text"><span className="el-editor-badge-by">Powered by</span> Email Love</span>
  </a>
}
