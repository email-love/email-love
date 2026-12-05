# Email Love Editor

A drag-and-drop email editor you can put in your own app. People build emails from a design system's components, edit the words, pictures and styles in place, and you get email-ready HTML. It renders with MJML in the browser, the same way it renders on export.

It's the editor inside the [Email Love](https://www.emaillove.com) Builder, open source under the BSD 3-Clause licence. It comes with the Ultimate Email Design System ([free on Figma](https://www.figma.com/community/file/1247396968159079452)), 217 components, built in. The engine underneath is [@email-love/core](https://github.com/email-love/email-love-sdk/tree/main/packages/core), in the same repository.

```sh
npm install @email-love/editor react react-dom
```

```jsx
import EmailLoveEditor from '@email-love/editor'
import '@email-love/editor/style.css'

<div style={{ height: 720 }}>
  <EmailLoveEditor
    email={{ open: async () => savedDocument, save: async document => saveSomewhere(document) }}
    images={{ upload: async file => ({ url: await uploadSomewhere(file) }) }}
    onOpen={async session => console.log(await session.getHTML())}
  />
</div>
```

Without React of your own:

```js
import { mountEmailLoveEditor } from '@email-love/editor'

const editor = mountEmailLoveEditor(document.getElementById('editor'), { email, images })
const session = await editor.ready
const html = await session.getHTML()
```

React 18 or 19 is your app's own. The element needs a height. The renderer runs in a worker file that ships beside `index.js`; bundlers copy it for you. With Vite, also leave the package out of its development pre-bundling, or the worker isn't found while developing:

```js
// vite.config.js
export default { plugins: [react()], optimizeDeps: { exclude: ['@email-love/editor'] } }
```

To try it without an app: `npm run demo` at the repository's root.

## Your app keeps the data

The editor has no server and sends nothing anywhere. Your app decides where emails and pictures go:

| Option | |
| --- | --- |
| `email.open()` | Returns the saved document, or nothing |
| `email.save(document)` | Keeps it. Throw to have it tried again (1, 3 and 8 seconds later); throw an error with `retry: false` not to |
| `email.startFrom` | The document for an email with nothing saved yet. It isn't saved until it's changed |
| `images.upload(file)` | Returns `{ url, alt }` or the address. It must be https. `images.types` and `images.maxBytes` limit the file |
| `autosaveAfter` | Milliseconds after a change (2000); `null` to save only when asked |
| `testSend({ to, subject, html })` | Shows Send test in the top bar. The editor makes the HTML; your app sends it |
| `ai` | `{ writeAltText(src, alt), suggestSubjects({ subject, preheader, text }), assistant({ prompt, document, designSystem, selected, history }) }`, each optional. Shows Write with AI under a picture's alt text, Suggest by the subject, and Ask AI in the top bar. Ask AI's `document` replaces the email as one change that Undo takes back |
| `collab` | `{ start({ session, presence, report }) }`, returning `{ select(presence), stop() }`. For your own co-editing: the editor shows the people you `report({ status, people })` and outlines the sections they have selected, tells you this person's selection through `select`, and takes teammates' edits through `session.receive(ops)` and `session.refresh()` |

The editor is the Email Love Builder's: layers, layouts, blocks and components on the left, the email at Desktop, Mobile and Dark mode side by side on a zoomable canvas, and the Style panel on the right. Live co-editing, comments, AI and accounts are not part of the editor. Add them in your own app if you want them: the session gives you the HTML, MJML and plain text to send, and every change through `onChange`.

## Paid hosted version (optional)

Email Love has a paid hosted version of the SDK, free for your first 50 users a month and then from $299 a month ([plans](https://emaillove.com/sdk)). On it, Email Love stores the pictures, sends the test emails and runs the AI (on the plan's AI credits: alt text and subject lines 1 each, an Ask AI draft 1, an edit 0.5). Your server makes a 10-minute editor token with its secret key, and `@email-love/editor/hosted` does the rest:

```jsx
import { hostedEditor } from '@email-love/editor/hosted'

const hosted = hostedEditor({ getToken: () => fetch('/your-server/email-love-token').then(r => r.json()) })
<EmailLoveEditor {...hosted} email={email} />
```

`hostedEditor({ getToken, ai: false })` leaves the AI buttons out. On Platform and up, live co-editing is a separate package that isn't open source: `hostedEditor({ getToken, coEditing })` with `coEditing` from `@email-love/co-editing`, and your server adds `"email"` (your id for the email) to its token request. The editor itself still calls no server: only `hosted.js` does, and only when you import it. See [the hosted docs](https://help.emaillove.com/sdk/authentication).

## Design systems

| Option | |
| --- | --- |
| `designSystem` | `{ tokens, components }` ([Core's FORMAT.md](https://github.com/email-love/email-love-sdk/blob/main/packages/core/FORMAT.md)). Leave it out for the Ultimate Email Design System, loaded only then |
| `components` | Your own components, in the same format, added to the design system's. One that can't be used is left out, and `onError` gets an error with `code: 'COMPONENT_PROBLEMS'` and `problems` |
| `modules` | The component keys people can add |
| `assetBase` | Where you serve the starter's pictures and the carousel, accordion and social icons. Default https://app.emaillove.com |

## The session

`onOpen(session)` gives you `save()`, `close()`, `getJSON()`, `upload(file)`, and `getHTML()`, `getMJML()` and `getText()`, which return promises. `session.subscribe(({ status, error }) => …)` reports `loading`, `load-failed`, `saved`, `unsaved`, `saving` and `save-failed`.

Other options: `name` (the email's name over the canvas and in the Style panel; `onNameChange(name)` when it's changed there), `readOnly`, `onChange(document)`, `onError(error)`.

`style.css` applies only inside the editor, and its dialogs open inside it too. The Inter font is used if your page has it.

## Building from source

At the repository's root:

```sh
npm install
npm run build   # packages/editor/dist/
npm test
```

The editor's own code is in `src/components/eds2` and `src/sdk`. It imports Core's source from `packages/core/src`, so a change to Core shows in the editor at once.

## Licence

BSD 3-Clause, Copyright Email Love LLC. `dist/THIRD_PARTY_NOTICES.md` lists the packages the build includes and their licences. The Email Love name and logo aren't covered by the licence.
