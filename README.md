# Email Love SDK

[![npm @email-love/editor](https://img.shields.io/npm/v/@email-love/editor?label=%40email-love%2Feditor)](https://www.npmjs.com/package/@email-love/editor)
[![npm @email-love/core](https://img.shields.io/npm/v/@email-love/core?label=%40email-love%2Fcore)](https://www.npmjs.com/package/@email-love/core)
[![Tests](https://github.com/email-love/email-love-sdk/actions/workflows/test.yml/badge.svg)](https://github.com/email-love/email-love-sdk/actions/workflows/test.yml)
[![License: BSD-3-Clause](https://img.shields.io/badge/license-BSD--3--Clause-blue.svg)](LICENSE)

An open-source, drag-and-drop email editor you can put in your own app. People build emails from a design system's components and edit words, pictures and styles in place. You get email-ready HTML, rendered with MJML in the browser.

- **Design-system based.** Emails are made of components, not loose blocks, so every email stays on brand.
- **Email-ready output.** HTML, MJML and plain text, tested across the inbox clients Email Love supports, Outlook included.
- **No server.** Everything runs in the browser. Your app decides where emails and pictures are saved.
- **217 components included.** The Ultimate Email Design System ([free on Figma](https://www.figma.com/community/file/1247396968159079452)) and four starter emails are built in. You can also bring your own.

## What's in it

- **[`@email-love/editor`](packages/editor)**: the drag-and-drop editor. This is the one to install. It has the engine built in, so it's one package with no other dependencies besides React.
- **[`@email-love/core`](packages/core)**: just the engine, for rendering, checking or importing emails without the editor, for example on your server. It runs in Node or the browser, with no React.

## Quick start

```sh
npm install @email-love/editor react react-dom
```

```jsx
import EmailLoveEditor from '@email-love/editor'
import '@email-love/editor/style.css'

export default function App() {
  return (
    <div style={{ height: 720 }}>
      <EmailLoveEditor
        email={{
          open: async () => JSON.parse(localStorage.getItem('email') || 'null'),
          save: async document => localStorage.setItem('email', JSON.stringify(document)),
        }}
        images={{ upload: async file => ({ url: await uploadSomewhere(file) }) }}
        onOpen={async session => console.log(await session.getHTML())}
      />
    </div>
  )
}
```

Without React of your own:

```js
import { mountEmailLoveEditor } from '@email-love/editor'
import '@email-love/editor/style.css'

const editor = mountEmailLoveEditor(document.getElementById('editor'), { email, images })
const session = await editor.ready
const html = await session.getHTML()
```

Just the engine, with no editor:

```js
import { renderEmail } from '@email-love/core'
import { starterDesignSystem, starterEmails } from '@email-love/core/starter'

const [welcome] = starterEmails()
const { html, mjml, errors } = await renderEmail(starterDesignSystem(), welcome.document)
```

## Options

| Option | |
| --- | --- |
| `email.open()` / `email.save(document)` | Load and keep the document. A save that throws is tried again |
| `email.startFrom` | The document for an email with nothing saved yet |
| `images.upload(file)` | Returns `{ url, alt }`. `images.types` and `images.maxBytes` limit the file |
| `designSystem` | `{ tokens, components }`. Leave it out for the Ultimate Email Design System |
| `components` | Your own components, added to the design system's |
| `modules` | The component keys people can add |
| `autosaveAfter` | Milliseconds after a change (default 2000); `null` to save only when asked |
| `readOnly`, `onChange`, `onError`, `onOpen` | |

The session from `onOpen` gives you `getHTML()`, `getMJML()`, `getText()`, `getJSON()`, `save()` and `subscribe()`. All the options are in the [editor's README](packages/editor). The document and design-system formats, and how to write your own components, are in [FORMAT.md](packages/core/FORMAT.md).

## Adding your own features

Live co-editing, test emails, AI and export to sending platforms aren't part of the editor. It gives you places to plug in your own:

- Pass `testSend({ to, subject, html })` and the editor shows Send test. It makes the HTML and your app sends it.
- Pass `ai` (`writeAltText`, `suggestSubjects`, `assistant`, each optional) and it shows the AI buttons, run by your own functions.
- Pass `collab` and it shows who else is in the email and which section each person has selected, with teammates' edits coming in through the session (`session.receive`, `session.refresh`).
- `onChange` gives you every change, and the session gives you the HTML, MJML and plain text to send with any platform.

See the [editor's README](packages/editor) for what each one takes and returns.

## Paid hosted version

If you'd rather not run those parts yourself, Email Love has a paid hosted version of the SDK. It adds image hosting, test emails and AI (Ask AI drafts and edits, alt text, subject lines) through `@email-love/editor/hosted`. Live co-editing is on Platform and up, through a separate package that isn't open source (`@email-love/co-editing`). Figma import and export to sending platforms are coming. It's free for your first 50 users a month, then plans start at $299 a month. Your server makes a short-lived editor token with a secret key, and the editor itself still calls no server. See [plans](https://emaillove.com/sdk) and the [hosted docs](https://help.emaillove.com/sdk/quick-start).

## Development

```sh
git clone https://github.com/email-love/email-love-sdk.git
cd email-love-sdk
npm install
npm test        # Core's tests, then the editor's build and tests
npm run demo    # the editor at http://localhost:5341/packages/editor/demo/
```

The editor imports Core's source from `packages/core/src`, so a change to Core shows up in the editor straight away.

Issues and pull requests are welcome. Sign off your commits (`git commit -s`, the [Developer Certificate of Origin](https://developercertificate.org)).

## License

BSD 3-Clause, Copyright Email Love LLC. Each package lists the third-party code it includes. The Email Love name and logo aren't covered by the license.
