import { D as q, C as X, A as Q, r as ee, j as ae } from "./edsContent-B48V_YkK.js";
const $ = {
  klaviyo: { label: "Klaviyo", language: "Django", example: "{{ first_name|default:'there' }}" },
  mailchimp: { label: "Mailchimp", language: "Merge tags", example: "*|FNAME|*" },
  hubspot: { label: "HubSpot", language: "HubL", example: "{{ contact.firstname }}" },
  sendgrid: { label: "SendGrid", language: "Handlebars", example: "{{first_name}}" },
  brevo: { label: "Brevo", language: "Brevo template language", example: "{{ contact.FIRSTNAME }}" },
  activecampaign: { label: "ActiveCampaign", language: "Personalization tags", example: "%FIRSTNAME%" },
  moengage: { label: "MoEngage", language: "Jinja", example: "{{UserAttribute['First Name']|default('', true)}}" },
  mailjet: { label: "Mailjet", language: "Contact properties", example: '[[data:firstname:""]]' },
  postmark: { label: "Postmark", language: "Mustachio", example: "{{first_name}}" },
  pardot: { label: "Pardot", language: "Variable tags", example: "%%first_name%%" },
  dotdigital: { label: "Dotdigital", language: "Contact data fields", example: "@FIRSTNAME@" },
  airship: { label: "Airship", language: "Handlebars", example: "{{first_name}}" },
  sailthru: { label: "Sailthru", language: "Zephyr", example: "{profile.vars.first_name}" },
  emarsys: { label: "Emarsys", language: "ESL", example: "{{ Contact.1 }}" },
  mailerlite: { label: "MailerLite", language: "Variables", example: "{$name}" },
  mailerliteclassic: { label: "MailerLite Classic", language: "Variables", example: "{$name}" },
  blueshift: { label: "Blueshift", language: "Liquid", example: "{{ user.firstname }}" },
  netcore: { label: "Netcore", language: "Attributes", example: "[%FIRST_NAME%]" },
  sendx: { label: "SendX", language: "Merge tags", example: "{{.FirstName}}" },
  onesignal: { label: "OneSignal", language: "Liquid", example: "{{ first_name }}" },
  acoustic: { label: "Acoustic", language: "Personalization fields", example: "%%First Name%%" },
  zeta: { label: "Zeta", language: "ZML", example: "{{ first_name | default: 'there' }}" },
  insider: { label: "Insider One", language: "Dynamic content", example: "{{name|there}}" },
  marketo: { label: "Marketo", language: "Tokens", example: "{{lead.First Name:default=there}}" }
}, re = Object.keys($), U = { braze: "Braze", iterable: "Iterable", customerio: "Customer.io", sfmc: "Salesforce Marketing Cloud", beehiiv: "Beehiiv", ...Object.fromEntries(re.map((e) => [e, $[e].label])) }, ne = /^(w|a)[1-9]\d{0,15}$/, oe = (e) => typeof e == "string" && ne.test(e), se = /* @__PURE__ */ new Set(["first_name", "last_name", "email_address", "phone_number", "city", "country", "gender", "language", "date_of_birth", "time_zone", "user_id", "braze_id"]), L = se, te = ["primary", "secondary", "accent", "text", "text_muted", "background", "surface", "inverse", "border", "link", "button_bg", "button_text"], ie = ["primary", "secondary", "inverse", "accent", "surface", "background"], m = Object.freeze(Object.fromEntries([
  ...te.map((e) => [`color.${e}`, "color"]),
  ...ie.map((e) => [`color_on.${e}`, "color"]),
  ...["logo", "logo_on_dark"].flatMap((e) => [[`${e}.src`, "url"], [`${e}.alt`, "text"], [`${e}.href`, "url"]]),
  ["links.login", "url"],
  ["links.support", "url"],
  ["brand_name", "text"]
])), z = /^(?:profile\.)?[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*){0,5}$/, T = /* @__PURE__ */ new Set(["__proto__", "prototype", "constructor", "this"]), W = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
class le extends Error {
  constructor(a) {
    super(a), this.code = "DYNAMIC_BRANDING_INVALID";
  }
}
const u = (e) => {
  throw new le(e);
};
function G(e, a) {
  return String(a).split(".").reduce((r, n) => r && !T.has(n) && Object.hasOwn(r, n) ? r[n] : void 0, e);
}
function Ue(e, a, r) {
  Object.hasOwn(m, a) || u("Unknown brand value");
  const n = a.split("."), o = n.pop();
  let t = e;
  for (const i of n)
    (!t[i] || typeof t[i] != "object") && (t[i] = {}), t = t[i];
  t[o] = r;
}
const P = (e) => typeof e == "string" && e.startsWith("$tokens.") && Object.hasOwn(m, e.slice(8)) ? e.slice(8) : null;
function x(e, a) {
  const r = P(e);
  return r ? G(a, r) : Array.isArray(e) ? e.map((n) => x(n, a)) : e && typeof e == "object" ? Object.fromEntries(Object.entries(e).map(([n, o]) => [n, x(o, a)])) : e;
}
function de(e) {
  try {
    const a = new URL(e);
    return a.protocol === "https:" && W.test(a.hostname) && !a.username && !a.password && !a.port && /^https:\/\/[a-z0-9.-]+(?:[/?#][A-Za-z0-9._~:/?#@!$&()*+,;=%-]{0,700})?$/.test(e) && e.length <= 800;
  } catch {
    return !1;
  }
}
function V(e, a) {
  const r = Object.hasOwn(m, e) && m[e];
  return r || u("Unknown brand value"), (typeof a != "string" || !a.trim()) && u(`${g(e)}: a fallback is required.`), r === "color" ? (/^#[0-9a-f]{6}$/i.test(a) || u(`${g(e)}: the fallback must be a six-digit hex color, like #123456.`), a.toUpperCase()) : (r === "text" && (a.length > 80 || /[\x00-\x1f\x7f<>"{}]/.test(a)) && u(`${g(e)}: use up to 80 characters of plain text, without < > " { or }.`), r === "url" && !de(a) && u(`${g(e)}: the fallback must be a complete https:// address.`), a);
}
function Z(e, a, r) {
  (!Array.isArray(a) || !a.length || a.length > 8 || a.some((o) => typeof o != "string" || !W.test(o) || o !== o.toLowerCase() || o.endsWith(".invalid") || o.endsWith(".localhost"))) && u(`${g(e)}: enter up to eight exact, lowercase hosts, separated by commas, like cdn.example.com.`);
  const n = [...new Set(a)].sort();
  return n.map((o) => o.replaceAll(".", "[.]")).join("|").length > 850 && u(`${g(e)}: the allowed hosts are too long. Use fewer hosts.`), n.includes(new URL(r).hostname) || u(`${g(e)}: the allowed hosts must include the fallback host.`), n;
}
const N = Object.freeze({
  iterable: { name: "Iterable", language: "Handlebars", example: "{{brand.colors.primaryColor}}", types: ["color", "url", "text"] },
  klaviyo: { name: "Klaviyo", language: "Django", example: "{{ person|lookup:'Brand color' }}", types: ["color", "url", "text"] },
  braze: { name: "Braze", language: "Liquid", example: "{{custom_attribute.${brand_color}}}", types: ["color", "url", "text"] },
  customerio: { name: "Customer.io", language: "Liquid", example: "{{ customer.brand.primary_color }}", types: ["color", "url"] },
  sfmc: { name: "Salesforce Marketing Cloud", language: "AMPscript", example: "%%Brand Color%%", types: ["color", "url", "text"] }
}), R = Object.keys(N), D = {
  hubspot: "HubSpot doesn’t apply filters to contact properties in emails, so Builder can’t check a recipient’s value before it’s used.",
  marketo: "Marketo runs logic only in Email Script tokens, which live in Marketo rather than in the email, and its tokens can’t check a value."
}, ue = {
  customerio: { text: "Customer.io’s two Liquid versions escape text differently, so Builder can’t write one safe check for both." }
}, w = (e) => N[e]?.name || U[e] || (e === "html" ? "HTML" : e);
function ce(e, a) {
  const r = N[e];
  return r ? r.types.includes(a) ? null : ue[e]?.[a] || `${r.name} can’t check this kind of value.` : D[e] ? D[e] : e === "html" || !e ? "HTML on its own has no recipient data." : `Builder doesn’t write recipient brand values for ${w(e)} yet.`;
}
const he = /^[^\x00-\x1f\x7f'"`{}%|\\<>$[\].]{1,80}$/, Y = /^[A-Za-z_][A-Za-z0-9_]*$/, Se = /* @__PURE__ */ new Set(["first_name", "last_name", "full_name", "email"]), me = /* @__PURE__ */ new Set(["customer", "journey", "trigger", "event"]), C = (e) => e.some((a) => T.has(a)), A = (e) => {
  const a = String(e).trim();
  return he.test(a) && !C([a]) ? a : null;
}, E = (e, a = 6) => {
  const r = String(e).split(".");
  return r.length >= 2 && r.length <= a && r.every((n) => Y.test(n)) && !C(r) ? r : null;
};
function ge(e) {
  const a = [];
  let r = "", n = null;
  for (const o of e) {
    if (n) {
      r += o, o === n && (n = null);
      continue;
    }
    if (o === "'" || o === '"') {
      n = o, r += o;
      continue;
    }
    if (o === "|") {
      a.push(r.trim()), r = "";
      continue;
    }
    r += o;
  }
  return n ? null : (a.push(r.trim()), a);
}
function fe(e, a) {
  const r = { error: "Use one merge tag, not several." };
  if (e === "sfmc") {
    if ((a.match(/%%/g) || []).length > 2) return r;
    const l = /^%%=\s*AttributeValue\(\s*(['"])([^'"]+)\1\s*\)\s*=%%$/i.exec(a);
    if (l) return { reference: l[2], tag: !0 };
    const S = /^%%([^%[\]=@]+)%%$/.exec(a);
    if (S) return { reference: S[1], tag: !0 };
    if (a.includes("%%")) return { logic: !0 };
    const h = /^\[([^\]]+)\]$/.exec(a);
    return { reference: h ? h[1] : a };
  }
  if (/\{%|\{\{\s*[#/^!>]|\{\{\s*else\b/.test(a)) return { logic: !0 };
  const n = (a.match(/\{\{/g) || []).length;
  if (n > 1) return r;
  let o = a, t = !1;
  if (n === 1) {
    if (!a.startsWith("{{")) return { error: "Paste just the merge tag, without other text around it." };
    if (!a.endsWith("}}")) return { error: a.includes("}}") ? "Paste just the merge tag, without other text around it." : "Paste the whole merge tag, from {{ to }}." };
    const l = a.startsWith("{{{") && a.endsWith("}}}");
    o = a.slice(l ? 3 : 2, l ? -3 : -2).trim(), t = !0;
  } else if (/\}\}/.test(a)) return { error: "Paste the whole merge tag, from {{ to }}." };
  const i = ge(o);
  if (!i || i.some((l) => !l)) return t ? { logic: !0 } : { reference: o };
  let [s, ...d] = i;
  for (; e === "klaviyo" && /^person(?:\|lookup:'[^']*')*$/.test(s) && d.length; ) {
    const l = /^lookup\s*:\s*(['"])([^'"]+)\1$/.exec(d[0]);
    if (!l) break;
    s = `${s}|lookup:'${l[2]}'`, d = d.slice(1);
  }
  return d.some((l) => !/^default\s*(?::|\(|$)/.test(l)) ? { logic: !0 } : t && /\s/.test(s.replace(/\$\{[^}]*\}/g, "").replace(/'[^']*'/g, "")) ? { logic: !0 } : { reference: s, tag: t };
}
function be(e, a) {
  const r = N[e];
  if (!r) return { error: ce(e, "text") };
  const n = r.example, o = typeof a == "string" ? a.trim() : "";
  if (!o) return { error: `Enter the ${r.name} field this value comes from, like ${n}.` };
  const t = fe(e, o);
  if (t.error) return { error: `${t.error} Use a single field, like ${n}.` };
  if (t.logic) return { error: `Use a single field, like ${n}. Filters and logic aren’t supported here.` };
  const i = t.reference.trim(), s = { error: `That isn’t a ${r.name} field. Use a single field, like ${n}.` };
  if (e === "iterable") return i.length <= 160 && z.test(i) && !C(i.split(".")) ? { value: i } : s;
  if (e === "klaviyo") {
    if (Se.has(i)) return { value: i };
    const d = /^person((?:\s*\|\s*lookup:'[^']*'){1,6})$/.exec(i), l = d ? [...d[1].matchAll(/lookup:'([^']*)'/g)].map((h) => h[1]) : E(i, 7) || (A(i) ? [i] : null), S = l && (l[0] === "person" && !d ? l.slice(1) : l).map(A);
    return S?.length && S.every(Boolean) ? { value: `person${S.map((h) => `|lookup:'${h}'`).join("")}` } : s;
  }
  if (e === "braze") {
    const d = /^custom_attribute\.\$\{([^{}]*)\}((?:\.[A-Za-z_][A-Za-z0-9_]*){0,5})$/.exec(i), l = /^\$\{([^{}]*)\}$/.exec(i);
    if (d || l) {
      const c = A((d || l)[1]);
      return c ? { value: l && L.has(c) ? `\${${c}}` : `custom_attribute.\${${c}}${d ? d[2] : ""}` } : s;
    }
    const S = E(i);
    if (S) return { value: `custom_attribute.\${${S[0]}}.${S.slice(1).join(".")}` };
    const h = A(i);
    return h ? { value: L.has(h) ? `\${${h}}` : `custom_attribute.\${${h}}` } : s;
  }
  if (e === "customerio") {
    const d = i.split("."), l = me.has(d[0]) ? d : ["customer", ...d];
    return l.length >= 2 && l.length <= 7 && l.every((S) => Y.test(S)) && !C(l) ? { value: l.join(".") } : s;
  }
  return e === "sfmc" && /^[A-Za-z0-9_][A-Za-z0-9 _-]{0,99}$/.test(i) && !/\s$/.test(i) ? { value: i } : s;
}
const v = 300;
function pe(e) {
  const a = typeof e == "string" ? e.trim() : "";
  return a ? /["<>]/.test(a) ? { error: 'A merge tag here can’t contain " < or >, which would break the email’s HTML. Use single quotes inside it.' } : /[\x00-\x1f\x7f]/.test(a) ? { error: "Keep the merge tag on one line." } : a.length > v ? { error: `Keep the merge tag under ${v} characters.` } : { value: a } : { error: "Paste the merge tag as you use it, like #{{button_color | default: '000000'}}." };
}
const I = Object.keys(U);
function ye(e) {
  (!e || e.version !== 1 || e.provider !== "iterable" || !e.bindings || Array.isArray(e.bindings) || typeof e.bindings != "object") && u("Dynamic branding must use the Iterable binding format"), Object.keys(e.bindings).length > Object.keys(m).length && u("Too many dynamic brand values");
  const a = {};
  for (const [r, n] of Object.entries(e.bindings)) {
    const o = Object.hasOwn(m, r) && m[r];
    (!o || !n || typeof n != "object") && u(`Unsupported dynamic brand value: ${r}`);
    const t = n.field;
    (typeof t != "string" || t.length > 160 || !z.test(t) || t.split(".").some((d) => T.has(d))) && u(`${g(r)}: enter a profile field path, not a merge-tag expression.`);
    const i = V(r, n.fallback), s = { field: t, fallback: i };
    o === "url" && (s.allowedHosts = Z(r, n.allowedHosts, i)), a[r] = s;
  }
  return { version: 1, provider: "iterable", bindings: a };
}
function ke(e) {
  (!e.bindings || Array.isArray(e.bindings) || typeof e.bindings != "object") && u("Dynamic branding must list its brand values"), Object.keys(e.bindings).length > Object.keys(m).length && u("Too many dynamic brand values");
  const a = {};
  for (const [r, n] of Object.entries(e.bindings)) {
    const o = Object.hasOwn(m, r) && m[r];
    (!o || !n || typeof n != "object") && u(`Unsupported dynamic brand value: ${r}`);
    const t = V(r, n.fallback), i = { fallback: t };
    o === "url" && (i.allowedHosts = Z(r, n.allowedHosts, t));
    const s = n.sources;
    (!s || typeof s != "object" || Array.isArray(s)) && u(`${g(r)}: add the field a platform reads it from, or switch it to Static.`);
    const d = g(r), l = Object.keys(s).find((h) => !I.includes(h));
    l && u(`${d}: Builder doesn’t export to ${w(l)}.`);
    const S = {};
    for (const h of [...R, ...I.filter((c) => !R.includes(c))]) {
      if (!Object.hasOwn(s, h)) continue;
      const c = s[h], b = w(h);
      (!c || typeof c != "object") && u(`${d}: ${b} needs a merge tag or a field.`);
      let k;
      if (c.code !== void 0) {
        const p = pe(c.code);
        p.error && u(`${d}, ${b}: ${p.error}`), k = { code: p.value };
      } else {
        N[h] || u(`${d}, ${b}: paste the merge tag as you use it in ${b}.`);
        const p = be(h, c.field);
        p.error && u(`${d}, ${b}: ${p.error}`), k = { field: p.value };
      }
      c.account !== void 0 && c.account !== null && c.account !== "" && (oe(c.account) || u(`${d}: that ${b} account isn’t connected to this workspace.`), k.account = c.account), c.tag !== void 0 && c.tag !== null && c.tag !== "" && ((typeof c.tag != "string" || c.tag.length > 120 || /[\x00-\x1f\x7f]/.test(c.tag)) && u(`${d}: that ${b} merge tag’s name can’t be stored.`), k.tag = c.tag), S[h] = k;
    }
    Object.keys(S).length || u(`${g(r)}: add the field a platform reads it from, or switch it to Static.`), i.sources = S, a[r] = i;
  }
  return { version: 2, bindings: a };
}
function Ne(e) {
  return e && typeof e == "object" && e.version === 2 ? ke(e) : ye(e);
}
function ze(e) {
  if (e == null) return { version: 2, bindings: {} };
  const a = Ne(e);
  return a.version === 2 ? a : { version: 2, bindings: Object.fromEntries(Object.entries(a.bindings).map(([r, { field: n, fallback: o, allowedHosts: t }]) => [r, { fallback: o, ...t ? { allowedHosts: t } : {}, sources: { iterable: { field: n } } }])) };
}
function Ae(e, a) {
  const r = P(a);
  return r && m[r] === "color" ? G(e, r) : a;
}
const We = (e) => !!P(e) && m[P(e)] === "color";
function F(e, a) {
  if (typeof e == "string" && e.startsWith("$tokens.")) {
    const r = e.slice(8), n = G(a, r), o = (t, i) => a?.dynamic_branding?.bindings?.[i] ? `$tokens.${i}` : Array.isArray(t) ? t.map((s, d) => o(s, `${i}.${d}`)) : t && typeof t == "object" ? Object.fromEntries(Object.entries(t).map(([s, d]) => [s, o(d, `${i}.${s}`)])) : t;
    return o(n, r);
  }
  return Array.isArray(e) ? e.map((r) => F(r, a)) : e && typeof e == "object" ? Object.fromEntries(Object.entries(e).map(([r, n]) => [r, F(n, a)])) : e;
}
const g = (e) => ({
  "color.primary": "Primary color",
  "color.secondary": "Secondary color",
  "color.accent": "Accent color",
  "color.text": "Text color",
  "color.text_muted": "Muted text",
  "color.background": "Page background",
  "color.surface": "Section background",
  "color.inverse": "Inverse background",
  "color.border": "Borders",
  "color.link": "Link color",
  "color.button_bg": "Button background",
  "color.button_text": "Button text",
  "logo.src": "Logo image",
  "logo.alt": "Logo alternative text",
  "logo.href": "Logo link",
  "logo_on_dark.src": "Dark-background logo image",
  "logo_on_dark.alt": "Dark-background logo alternative text",
  "logo_on_dark.href": "Dark-background logo link",
  "links.login": "Login link",
  "links.support": "Support link",
  brand_name: "Partner name"
})[e] || `Text on ${e.replace("color_on.", "")}`, Pe = ["Roboto|s|123456789", "Open Sans|s|345678", "Google Sans|s|4567", "Inter|s|123456789", "Poppins|s|123456789", "Montserrat|s|123456789", "Noto Sans JP|s|123456789", "Lato|s|13479", "Roboto Condensed|s|123456789", "Arimo|s|4567", "Oswald|s|234567", "Noto Sans|s|123456789", "Roboto Mono|m|1234567", "DM Sans|s|123456789", "Roboto Slab|r|123456789", "Raleway|s|123456789", "Nunito|s|23456789", "Nunito Sans|s|23456789", "Outfit|s|123456789", "Playfair Display|r|456789", "Kanit|s|123456789", "Merriweather|r|3456789", "Bebas Neue|s|4", "Archivo Black|s|4", "Rubik|s|3456789", "Lora|r|4567", "Manrope|s|2345678", "JetBrains Mono|m|12345678", "Barlow|s|123456789", "PT Sans|s|47", "Ubuntu|s|3457", "Prompt|s|123456789", "Jost|s|123456789", "Black Ops One|d|4", "Plus Jakarta Sans|s|2345678", "Saira|s|123456789", "Bricolage Grotesque|s|2345678", "Noto Sans KR|s|123456789", "Cairo|s|23456789", "Figtree|s|3456789", "Space Grotesk|s|34567", "Karla|s|2345678", "Share Tech|s|4", "Smooch Sans|s|123456789", "Cormorant Garamond|r|34567", "Work Sans|s|123456789", "Archivo|s|123456789", "Noto Serif|r|123456789", "Barlow Condensed|s|123456789", "Noto Sans TC|s|123456789", "Anton|s|4", "Source Sans 3|s|23456789", "Inter Tight|s|123456789", "Quicksand|s|34567", "Urbanist|s|123456789", "Mulish|s|23456789", "Source Code Pro|m|23456789", "IBM Plex Sans|s|1234567", "Schibsted Grotesk|s|456789", "PT Serif|r|47", "Instrument Serif|r|4", "Josefin Sans|s|1234567", "Libre Franklin|s|123456789", "Noto Sans SC|s|123456789", "Inconsolata|m|23456789", "EB Garamond|r|45678", "Fira Sans|s|123456789", "Noto Serif JP|r|23456789", "Lobster Two|d|47", "Assistant|s|2345678", "Heebo|s|123456789", "Geist|s|123456789", "Libre Baskerville|r|4567", "Rajdhani|s|34567", "Slabo 27px|r|4", "Titillium Web|s|234679", "Alfa Slab One|d|4", "Noto Color Emoji|s|4", "Fredoka|s|34567", "DM Serif Display|r|4", "Bitter|r|123456789", "Cabin|s|4567", "Mukta|s|2345678", "Fraunces|r|123456789", "Noto Sans Khmer|s|123456789", "IBM Plex Mono|m|1234567", "Merriweather Sans|s|345678", "Nanum Gothic|s|478", "Newsreader|r|2345678", "Source Serif 4|r|23456789", "Tajawal|s|2345789", "Cinzel|r|456789", "Red Hat Display|s|3456789", "Sora|s|12345678", "Fjalla One|s|4", "Noto Sans Telugu|s|123456789", "Dancing Script|h|4567", "Instrument Sans|s|4567", "Google Sans Flex|s|123456789", "Ramabhadra|s|4", "Anek Telugu|s|12345678", "Changa One|d|4", "Barlow Semi Condensed|s|123456789", "Public Sans|s|123456789", "Exo 2|s|123456789", "Oxygen|s|347", "Bodoni Moda|r|456789", "Geist Mono|m|123456789", "Epilogue|s|123456789", "Hind Siliguri|s|34567", "Hanken Grotesk|s|123456789", "Caveat|h|4567", "Crimson Text|r|467", "Teko|s|34567", "Bungee|d|4", "Roboto Flex|s|123456789", "Saira Condensed|s|123456789", "Arvo|r|47", "PT Sans Narrow|s|47", "Chakra Petch|s|34567", "Oxanium|d|2345678", "Space Mono|m|47", "Abel|s|4", "M PLUS 1p|s|1345789", "Orbitron|s|456789", "Almarai|s|3478", "Dosis|s|2345678", "Domine|r|4567", "Lexend|s|123456789", "Lilita One|d|4", "Noto Sans Thai|s|123456789", "Maven Pro|s|456789", "Asap Condensed|s|23456789", "Be Vietnam Pro|s|123456789", "Aleo|r|123456789", "Archivo Narrow|s|4567", "Questrial|s|4", "Unbounded|s|23456789", "ABeeZee|s|4", "M PLUS Rounded 1c|s|1345789", "Zilla Slab|r|34567", "Shadows Into Light|h|4", "Albert Sans|s|123456789", "Abril Fatface|d|4", "Spectral|r|2345678", "Cormorant|r|34567", "Exo|s|123456789", "Hind|s|34567", "League Spartan|s|123456789", "Pacifico|h|4", "Lexend Deca|s|123456789", "Gravitas One|d|4", "Righteous|d|4", "IBM Plex Serif|r|1234567", "Geologica|s|123456789", "Overpass|s|123456789", "Varela Round|s|4", "Frank Ruhl Libre|r|3456789", "Nanum Myeongjo|r|478", "Atkinson Hyperlegible|s|47", "Lobster|d|4", "Noto Sans Arabic|s|123456789", "Noto Serif TC|r|23456789", "Asap|s|123456789", "Noto Serif KR|r|23456789", "Courier Prime|m|47", "Noto Kufi Arabic|s|123456789", "DM Mono|m|345", "Noto Serif SC|r|23456789", "Amiri|r|47", "News Cycle|s|47", "Zen Kaku Gothic New|s|34579", "Faustina|r|345678", "Comfortaa|d|34567", "Fira Sans Condensed|s|123456789", "Zeyada|h|4", "Hammersmith One|s|4", "Literata|r|23456789", "M PLUS 1|s|123456789", "Yellowtail|h|4", "Luckiest Guy|d|4", "LINE Seed JP|s|1478", "Crimson Pro|r|23456789", "IBM Plex Sans Arabic|s|1234567", "DM Serif Text|r|4", "Marcellus|r|4", "Noto Naskh Arabic|r|4567", "Shippori Mincho|r|45678", "Sofia Sans|s|123456789", "Playfair|r|3456789", "Baloo 2|d|45678", "Catamaran|s|123456789", "Play|s|47", "STIX Two Text|r|4567", "Signika|s|34567", "Concert One|d|4", "Lexend Giga|s|123456789", "Russo One|s|4", "Gloria Hallelujah|h|4", "Monda|s|4567", "Prata|r|4", "Golos Text|s|456789", "Onest|s|123456789", "Alegreya|r|456789", "Baskervville|r|4567", "Great Vibes|h|4", "Rethink Sans|s|45678", "Readex Pro|s|234567", "Syne|s|45678", "Sanchez|r|4", "Quantico|s|47", "Bangers|d|4", "Oleo Script|d|47", "Permanent Marker|h|4", "Special Elite|d|4", "IBM Plex Sans Condensed|s|1234567", "M PLUS 2|s|123456789", "Viga|s|4", "Comic Neue|h|347", "Bree Serif|r|4", "Calistoga|d|4", "Cantarell|s|47", "Tenor Sans|s|4", "Noto Sans Display|s|123456789", "Noto Sans Tamil|s|123456789", "Libre Caslon Text|r|47", "Satisfy|h|4", "Audiowide|d|4", "Zen Maru Gothic|s|34579", "Amatic SC|h|47", "Pixelify Sans|d|4567", "Roboto Serif|r|123456789", "Yanone Kaffeesatz|s|234567", "Gothic A1|s|123456789", "Acme|s|4", "Kalam|h|347", "Suez One|r|4", "Changa|s|2345678", "Nanum Gothic Coding|h|47", "Chivo|s|123456789", "Vollkorn|r|456789", "Hind Madurai|s|34567", "Indie Flower|h|4", "Noto Nastaliq Urdu|r|4567", "Red Hat Text|s|34567", "Sarabun|s|12345678", "Libre Barcode 39|d|4", "Alegreya Sans|s|1345789", "Sawarabi Mincho|r|4", "Courgette|h|4", "Gloock|r|4", "Khand|s|34567", "Antonio|s|1234567", "Antic Slab|r|4", "Kumbh Sans|s|123456789", "Vazirmatn|s|123456789", "Noto Sans Devanagari|s|123456789", "Noto Sans Mono|s|123456789", "Alexandria|s|123456789", "Sawarabi Gothic|s|4", "Patrick Hand|h|4", "Saira Extra Condensed|s|123456789", "BIZ UDPGothic|s|47", "Cardo|r|47", "Old Standard TT|r|47", "League Gothic|s|4", "Passion One|d|479", "Google Sans Code|m|345678", "Press Start 2P|d|4", "Rubik Mono One|s|4", "Allura|h|4", "Share Tech Mono|m|4", "Crete Round|r|4", "Kaushan Script|h|4", "Rowdies|d|347", "Biryani|s|2346789", "Ubuntu Condensed|s|4", "Signika Negative|s|34567", "Gruppo|s|4", "Andada Pro|r|45678", "Belanosima|s|467", "Sacramento|h|4", "Anuphan|s|1234567", "Martel|r|2346789", "VT323|m|4", "Yantramanav|s|134579", "Francois One|s|4", "Gabarito|d|456789", "Potta One|d|4", "Rokkitt|r|123456789", "Patua One|d|4", "Philosopher|s|47", "Quattrocento|r|47", "Tinos|r|47", "Montserrat Alternates|s|123456789", "Cutive Mono|m|4", "Alata|s|4", "Pinyon Script|h|4", "Josefin Slab|r|1234567", "Overpass Mono|m|34567", "Unna|r|47", "PT Sans Caption|s|47", "Didact Gothic|s|4", "Tektur|d|456789", "Amaranth|s|47", "Fira Code|m|34567", "Paytone One|s|4", "Advent Pro|s|123456789", "Mada|s|23456789", "Damion|h|4", "Sofia Sans Condensed|s|123456789", "Noticia Text|r|47", "Lalezar|s|4", "Gilda Display|r|4", "Noto Sans Malayalam|s|123456789", "Krub|s|234567", "Alex Brush|h|4", "Encode Sans|s|123456789", "Actor|s|4", "Slabo 13px|r|4", "Bai Jamjuree|s|234567", "Doppio One|s|4", "IBM Plex Sans Thai|s|1234567", "PT Mono|m|4", "Yeseva One|d|4", "Bowlby One SC|d|4", "Staatliches|d|4", "Poiret One|d|4", "Arsenal|s|47", "Pattaya|s|4", "Zen Old Mincho|r|45679", "Creepster|d|4", "Nanum Pen Script|h|4", "Cookie|h|4", "Commissioner|s|123456789", "Libre Bodoni|r|4567", "Comic Relief|d|47", "Judson|r|47", "Delius|h|4", "Jua|s|4", "Radio Canada|s|34567", "Unica One|d|4", "Cormorant Infant|r|34567", "Mochiy Pop One|s|4", "Black Han Sans|s|4", "GFS Didot|r|4", "Dela Gothic One|d|4", "Petrona|r|123456789", "Brygada 1918|r|4567", "Ms Madi|h|4", "Noto Sans Bengali|s|123456789", "Reenie Beanie|h|4", "Michroma|s|4", "Sen|s|45678", "Chelsea Market|d|4", "Volkhov|r|47", "Fugaz One|d|4", "Goldman|d|47", "Jersey 25|d|4", "Sofia Sans Extra Condensed|s|123456789", "Vidaloka|r|4", "Mitr|s|234567", "Titan One|d|4", "Shippori Mincho B1|r|45678", "Amita|h|47", "Reem Kufi|s|4567", "Parisienne|h|4", "Georama|s|123456789", "Belleza|s|4", "Metamorphous|d|4", "Noto Sans Hebrew|s|123456789", "Fira Mono|m|457", "Rock Salt|h|4", "Arapey|r|4", "Anek Bangla|s|12345678", "Tiro Devanagari Hindi|r|4", "Afacad|s|4567", "PT Serif Caption|r|4", "Berkshire Swash|h|4", "Rammetto One|d|4", "Merienda|h|3456789", "Wix Madefor Text|s|45678", "Istok Web|s|47", "Besley|r|456789", "Alice|r|4", "Forum|d|4", "El Messiri|s|4567", "Jura|s|34567", "Secular One|s|4", "Encode Sans Condensed|s|123456789", "Saira Semi Condensed|s|123456789", "Fira Sans Extra Condensed|s|123456789", "Monomaniac One|s|4", "Reddit Sans|s|23456789", "Bowlby One|d|4", "Funnel Sans|s|345678", "Lustria|r|4", "Playfair Display SC|r|479", "Anaheim|s|45678", "Familjen Grotesk|s|4567", "Pirata One|d|4", "Metrophobic|s|4", "Mrs Saint Delafield|h|4", "Italianno|h|4", "Cinzel Decorative|d|479", "Sriracha|h|4", "Bad Script|h|4", "Kosugi Maru|s|4", "Balsamiq Sans|d|47", "Neuton|r|23478", "Varela|s|4", "Radio Canada Big|s|4567", "Eczar|r|45678", "Anonymous Pro|m|47", "Days One|s|4", "Playball|d|4", "Ropa Sans|s|4", "Caprasimo|d|4", "Qwitcher Grypen|h|47", "Averia Serif Libre|d|347", "Architects Daughter|h|4", "Carlito|s|47", "Baloo Bhai 2|d|45678", "Quattrocento Sans|s|47", "Kaisei Decol|r|457", "Hind Guntur|s|34567", "Blinker|s|12346789", "Mukta Malar|s|2345678", "Tangerine|h|47", "IBM Plex Sans JP|s|1234567", "Racing Sans One|d|4", "Allison|h|4", "Azeret Mono|m|123456789", "Noto Sans HK|s|123456789", "Khula|s|34678", "Abhaya Libre|r|45678", "Noto Serif Bengali|r|123456789", "Bevan|r|4", "Gelasio|r|4567", "Mate|r|4", "Monoton|d|4", "Homemade Apple|h|4", "Zalando Sans|s|23456789", "Eater|d|4", "Big Shoulders|d|123456789", "Taviraj|r|123456789", "Chango|d|4", "Afacad Flux|s|123456789", "Andika|s|47", "Host Grotesk|s|345678", "Gudea|s|47", "Funnel Display|d|345678", "ZCOOL QingKe HuangYou|s|4", "Pangolin|h|4", "Murecho|s|123456789", "Charis SIL|r|47", "Cousine|m|47", "Ibarra Real Nova|r|4567", "Pathway Gothic One|s|4", "Gochi Hand|h|4", "Do Hyeon|s|4", "Noto Sans Symbols 2|s|4", "Pragati Narrow|s|47", "Charm|h|47", "Noto Serif Display|r|123456789", "Anek Latin|s|12345678", "Ubuntu Mono|m|47", "Mr Dafoe|h|4", "Tienne|r|479", "Special Gothic Expanded One|s|4", "Limelight|d|4", "Ultra|r|4", "Sorts Mill Goudy|r|4", "Spline Sans|s|34567", "Baloo Bhaijaan 2|d|45678", "Fahkwang|s|234567", "Fanwood Text|r|4", "Pridi|r|234567", "IBM Plex Sans KR|s|1234567", "Caveat Brush|h|4", "Hind Vadodara|s|34567", "Atkinson Hyperlegible Next|s|2345678", "Basic|s|4", "Dongle|s|347", "Lusitana|r|47", "Ovo|r|4", "Gantari|s|123456789", "Hachi Maru Pop|h|4", "Darker Grotesque|s|3456789", "Alumni Sans|s|123456789", "Lexend Zetta|s|123456789", "Squada One|d|4", "Geo|s|4", "Sansita|s|4789", "Electrolize|s|4", "Pontano Sans|s|34567", "Martel Sans|s|2346789", "Telex|s|4", "BenchNine|s|347", "Adamina|r|4", "Lemonada|d|34567", "Coda|d|48", "Cabin Condensed|s|4567", "Tomorrow|s|123456789", "Poller One|d|4", "Aboreto|d|4", "Rye|d|4", "Huninn|s|4", "Sofia|h|4", "Ma Shan Zheng|h|4", "Mona Sans|s|23456789", "Handlee|h|4", "Niramit|s|234567", "Londrina Solid|d|1349", "Oooh Baby|h|4", "DotGothic16|s|4", "Noto Sans Sinhala|s|123456789", "Palanquin|s|1234567", "Libre Caslon Display|r|4", "Puritan|s|47", "Akshar|s|34567", "Silkscreen|d|47", "Stardos Stencil|d|47", "Italiana|s|4", "Krona One|s|4", "Zen Antique Soft|r|4", "Aclonica|s|4", "Vina Sans|d|4", "Knewave|d|4", "Noto Sans Georgian|s|123456789", "Expletus Sans|d|4567", "Nothing You Could Do|h|4", "Rozha One|r|4", "Honk|d|4", "Noto Sans Gujarati|s|123456789", "Suranna|r|4", "Syncopate|s|47", "Federo|s|4", "K2D|s|12345678", "Marcellus SC|r|4", "Just Another Hand|h|4", "Kiwi Maru|r|345", "Nixie One|d|4", "Noto Sans Math|s|4", "Aladin|d|4", "Fustat|s|2345678", "Quando|r|4", "Yuji Mai|r|4", "Averia Libre|d|347", "Young Serif|r|4", "Zen Kaku Gothic Antique|s|34579", "Lateef|r|2345678", "Leckerli One|h|4", "Libre Barcode 39 Text|d|4", "Yrsa|r|34567", "Kameron|r|4567", "Gowun Batang|r|47", "Kreon|r|34567", "Mandali|s|4", "Covered By Your Grace|h|4", "Sintony|s|47", "Spinnaker|s|4", "Wix Madefor Display|s|45678", "Delicious Handrawn|h|4", "ZCOOL XiaoWei|s|4", "Nata Sans|s|123456789", "Cantata One|r|4", "Noto Sans Myanmar|s|123456789", "Lexend Exa|s|123456789", "Bellefair|r|4", "Nanum Brush Script|h|4", "Shadows Into Light Two|h|4", "Fragment Mono|m|4", "Six Caps|s|4", "UnifrakturMaguntia|d|4", "Libertinus Serif|r|467", "Chivo Mono|m|123456789", "Niconne|h|4", "TikTok Sans|s|3456789", "Trirong|r|123456789", "Cuprum|s|4567", "Libertinus Math|d|4", "Marck Script|h|4", "Yatra One|d|4", "Glegoo|r|47", "Fredericka the Great|d|4", "Macondo Swash Caps|d|4", "Martian Mono|m|12345678", "Inria Serif|r|347", "Julius Sans One|s|4", "Livvic|s|12345679", "Kosugi|s|4", "Castoro|r|4", "Grandstander|d|123456789", "Oranienbaum|r|4", "Ruda|s|456789", "Chewy|d|4", "Cormorant SC|r|34567", "Radley|r|4", "Ubuntu Sans|s|12345678", "Carter One|d|4", "Noto Sans Gurmukhi|s|123456789", "Nova Square|d|4", "Itim|h|4", "Sofia Sans Semi Condensed|s|123456789", "DynaPuff|d|4567", "Prociono|r|4", "Economica|s|47", "Noto Sans Meetei Mayek|s|123456789", "Rubik Bubbles|d|4", "ZCOOL KuaiLe|s|4", "Graduate|r|4", "Mali|h|234567", "REM|s|123456789", "Alegreya Sans SC|s|1345789", "Rampart One|d|4", "Hedvig Letters Serif|r|4", "Arya|s|47", "Karma|r|34567", "Aref Ruqaa|r|47", "Parkinsans|s|345678", "Athiti|s|234567", "Noto Sans Symbols|s|123456789", "Angkor|d|4", "Markazi Text|r|4567", "MuseoModerno|d|123456789", "Sedgwick Ave Display|h|4", "Lexend Peta|s|123456789", "Rubik Spray Paint|d|4", "BIZ UDPMincho|r|47", "Playpen Sans|h|12345678", "Anton SC|s|4", "Shantell Sans|d|345678", "Gabriela|r|4", "Protest Riot|d|4", "Annie Use Your Telescope|h|4", "Antic Didone|r|4", "Lily Script One|d|4", "Noto Sans Oriya|s|123456789", "Quintessential|h|4", "Tiro Bangla|r|4", "Laila|r|34567", "Cal Sans|s|4", "Zalando Sans SemiExpanded|s|23456789", "Hahmlet|r|123456789", "Armata|s|4", "Special Gothic Condensed One|s|4", "Bentham|r|4", "ADLaM Display|d|4", "Style Script|h|4", "AR One Sans|s|4567", "Fjord One|r|4", "Corben|d|47", "Hina Mincho|r|4", "Skranji|d|47", "Red Hat Mono|m|34567", "Special Gothic|s|4567", "Neucha|h|4", "Podkova|r|45678", "Chiron GoRound TC|s|23456789", "Anybody|d|123456789", "Enriqueta|r|4567", "IM Fell English|r|4", "Noto Sans Chakma|s|4", "Red Rose|d|34567", "Baloo Thambi 2|d|45678", "Piazzolla|r|123456789", "RocknRoll One|s|4", "Alegreya SC|r|45789", "Cabin Sketch|d|47", "Kodchasan|s|234567", "Grenze Gotisch|d|123456789", "Candal|s|4", "Agbalumo|d|4", "Chonburi|d|4", "Alatsi|s|4", "Barriecito|d|4", "Arizonia|h|4", "BIZ UDGothic|s|47", "Marmelad|s|4", "Dangrek|d|4", "Glory|s|12345678", "Ysabeau Office|s|123456789", "Farro|s|3457", "Mansalva|h|4", "Sniglet|d|48", "Yuji Syuku|r|4", "Noto Serif Khojki|r|4567", "Shrikhand|d|4", "Yusei Magic|s|4", "Gugi|d|4", "Noto Sans Ol Chiki|s|4567", "Mouse Memoirs|s|4", "Alan Sans|s|3456789", "Bayon|s|4", "Koulen|d|4", "Germania One|d|4", "Turret Road|d|234578", "Mukta Mahee|s|2345678", "Cairo Play|s|23456789", "Irish Grover|d|4", "Modern Antiqua|d|4", "Average Sans|s|4", "Rufina|r|47", "Baloo Da 2|d|45678", "Oxygen Mono|m|4", "Arbutus Slab|r|4", "Suwannaphum|r|13479", "Amiko|s|467", "Trocchi|r|4", "Zalando Sans Expanded|s|23456789", "Libre Barcode 128|d|4", "Corinthia|h|47", "MedievalSharp|d|4", "Noto Sans Kannada|s|123456789", "Cedarville Cursive|h|4", "Goudy Bookletter 1911|r|4", "Proza Libre|s|45678", "Tilt Neon|d|4", "La Belle Aurore|h|4", "Norican|h|4", "Boogaloo|d|4", "Marvel|s|47", "Schoolbell|h|4", "Story Script|s|4", "STIX Two Math|r|4", "Donegal One|r|4", "Montagu Slab|r|1234567", "Spline Sans Mono|m|34567", "Wallpoet|d|4", "Monsieur La Doulaise|h|4", "BioRhyme|r|2345678", "Sarala|s|47", "Rancho|h|4", "Lacquer|d|4", "Bungee Inline|d|4", "Coming Soon|h|4", "Noto Sans Samaritan|s|4", "Spectral SC|r|2345678", "Klee One|h|46", "Recursive|s|3456789", "Stoke|r|34", "Vast Shadow|r|4", "Karantina|d|347", "Fasthand|d|4", "Aldrich|s|4", "Dawning of a New Day|h|4", "Rubik Doodle Shadow|d|4", "Akatab|s|456789", "Bubblegum Sans|d|4", "Tilt Warp|d|4", "Asul|r|47", "Reddit Sans Condensed|s|23456789", "Alef|s|47", "Zen Dots|d|4", "Protest Revolution|d|4", "Voltaire|s|4", "Braah One|s|4", "Hepta Slab|r|123456789", "Rubik Glitch|d|4", "Love Ya Like A Sister|d|4", "Beth Ellen|h|4", "Fondamento|h|4", "Kristi|h|4", "Allerta|s|4", "Pathway Extreme|s|123456789", "Calligraffitti|h|4", "Cormorant Unicase|r|34567", "Meie Script|h|4", "Sarina|d|4", "Anta|s|4", "Hurricane|h|4", "Caudex|r|47", "Ephesis|h|4", "Petit Formal Script|h|4", "Anek Devanagari|s|12345678", "Bungee Spice|d|4", "Mountains of Christmas|d|47", "KoHo|s|234567", "Grand Hotel|h|4", "Moon Dance|h|4", "Yesteryear|h|4", "Palanquin Dark|s|4567", "Sancreek|d|4", "Waiting for the Sunrise|h|4", "Cambay|s|47", "Gowun Dodum|s|4", "Zen Antique|r|4", "IM Fell DW Pica|r|4", "Atkinson Hyperlegible Mono|s|2345678", "IM Fell English SC|r|4", "Kavivanar|h|4", "David Libre|r|457", "Alike|r|4", "Noto Sans Ethiopic|s|123456789", "Caladea|r|47", "Major Mono Display|m|4", "Rouge Script|h|4", "Lekton|m|47", "Croissant One|d|4", "Seaweed Script|d|4", "B612|s|47", "Ribeye|d|4", "Baloo Tamma 2|d|45678", "Bona Nova SC|r|47", "Rakkas|d|4", "Balthazar|r|4", "Faster One|d|4", "Iceberg|d|4", "Average|r|4", "Rosario|s|34567", "Shippori Antique|s|4", "Boldonse|d|4", "IBM Plex Sans Hebrew|s|1234567", "Noto Serif Georgian|r|123456789", "Noto Sans Thai Looped|s|123456789", "Almendra|r|47", "Rochester|h|4", "Sigmar One|d|4", "Allerta Stencil|s|4", "Luxurious Roman|d|4", "Miriam Libre|s|4567", "Sunflower|s|357", "Zain|s|234789", "Bagel Fat One|d|4", "Freeman|d|4", "Platypi|r|345678", "Encode Sans Expanded|s|123456789", "Over the Rainbow|h|4", "Rubik Storm|d|4", "Zilla Slab Highlight|r|47", "Megrim|d|4", "Ruwudu|r|4567", "Sansita Swashed|d|3456789", "Share|s|47", "Rubik Marker Hatch|d|4", "Syne Mono|m|4", "Magra|s|47", "Coustard|r|49", "Ojuju|s|2345678", "Noto Emoji|s|34567", "Jaldi|s|47", "Arima|d|1234567", "MonteCarlo|h|4", "Capriola|s|4", "Herr Von Muellerhoff|h|4", "Halant|r|34567", "Moul|d|4", "Asta Sans|s|345678", "Noto Serif Devanagari|r|123456789", "Square Peg|h|4", "Noto Sans Armenian|s|123456789", "Maitree|r|234567", "Encode Sans Semi Condensed|s|123456789", "Tenali Ramakrishna|s|4", "Cormorant Upright|r|34567", "Prosto One|d|4", "Buenard|r|4567", "Inknut Antiqua|r|3456789", "UnifrakturCook|d|7", "Inder|s|4", "Kantumruy Pro|s|1234567", "Slackey|d|4", "Flow Circular|d|4", "Road Rage|d|4", "Coiny|d|4", "Vibur|h|4", "Qahiri|s|4", "Vujahday Script|h|4", "Aguafina Script|h|4", "Bakbak One|d|4", "Overlock|d|479", "Amarante|d|4", "Rambla|s|47", "Codystar|d|34", "Pompiere|d|4", "Inria Sans|s|347", "Noto Sans Kharoshthi|s|4", "Jomhuria|d|4", "Della Respira|r|4", "Life Savers|d|478", "Modak|d|4", "Hedvig Letters Sans|s|4", "Song Myung|r|4", "Borel|h|4", "Kablammo|d|4", "Sulphur Point|s|347", "Gluten|d|123456789", "Bilbo Swash Caps|h|4", "Karla Tamil Inclined|s|47", "Alkalami|r|4", "Sometype Mono|m|4567", "Supermercado One|d|4", "Walter Turncoat|h|4", "Vesper Libre|r|4579", "Harmattan|s|4567", "Sue Ellen Francisco|h|4", "Protest Strike|d|4", "Teachers|s|45678", "Gaegu|h|347", "Ruslan Display|d|4", "Bona Nova|r|47", "Amiri Quran|r|4", "Battambang|d|13479", "Kalnia|r|1234567", "Trade Winds|d|4", "B612 Mono|m|47", "Jersey 10|d|4", "Nobile|s|457", "Noto Sans Lao|s|123456789", "Nova Mono|m|4", "Finlandica Text|s|123456789", "Kelly Slab|d|4", "Antic|s|4", "Darumadrop One|d|4", "Julee|h|4", "Lancelot|d|4", "Numans|s|4", "Euphoria Script|h|4", "Birthstone|h|4", "Sail|d|4", "Rosarivo|r|4", "Meddon|h|4", "Nosifer|d|4", "Metal Mania|d|4", "Reggae One|d|4", "Gentium Book Plus|r|47", "Scheherazade New|r|4567", "Dynalight|d|4", "Galada|d|4", "Sarpanch|s|456789", "New Rocker|d|4", "Orelega One|d|4", "Playwrite HU|h|1234", "Playwrite NZ Basic|h|1234", "Fuzzy Bubbles|h|47", "Kaisei Tokumin|r|4578", "Aoboshi One|r|4", "Poetsen One|d|4", "Cambo|r|4", "Allan|d|47", "Hanalei Fill|d|4", "Kranky|d|4", "Uncial Antiqua|d|4", "Solway|r|34578", "Crafty Girls|h|4", "Gulzar|r|4", "Sekuya|d|4", "Charmonman|h|47", "Bungee Shade|d|4", "Whisper|h|4", "Anek Malayalam|s|12345678", "Hanuman|r|123456789", "Kdam Thmor Pro|s|4", "Scada|s|47", "Copse|r|4", "Kufam|s|456789", "Brawler|r|47", "Bellota|d|347", "Inclusive Sans|s|34567", "Birthstone Bounce|h|45", "Give You Glory|h|4", "Gotu|s|4", "Yomogi|h|4", "Oregano|d|4", "Zen Kurenaido|s|4", "Mallanna|s|4", "Train One|d|4", "Noto Serif HK|r|23456789", "Dokdo|d|4", "Kadwa|r|47", "Noto Serif Hebrew|r|123456789", "Snowburst One|d|4", "Noto Serif Thai|r|123456789", "Vollkorn SC|r|4679", "Mochiy Pop P One|s|4", "Molengo|s|4", "Cactus Classical Serif|r|4", "Baloo Chettan 2|d|45678", "McLaren|d|4", "Stick No Bills|s|2345678", "Unkempt|d|47", "Belgrano|r|4", "Bigshot One|d|4", "Kaisei Opti|r|457", "League Script|h|4", "Jockey One|s|4", "Montez|h|4", "Mirza|r|4567", "Meow Script|h|4", "Thasadith|s|47", "Contrail One|d|4", "Yarndings 12|d|4", "Madimi One|s|4", "Original Surfer|d|4", "Spicy Rice|d|4", "Reddit Mono|m|23456789", "Henny Penny|d|4", "Astloch|d|47", "Caesar Dressing|d|4", "Averia Sans Libre|d|347", "Cherry Bomb One|d|4", "Wendy One|s|4", "Kode Mono|m|4567", "Playwrite SK Guides|h|4", "Noto Sans Elbasan|s|4", "Cherry Swash|d|47", "Kalnia Glaze|d|1234567", "Xanh Mono|m|4", "Shojumaru|d|4", "Bitcount Single|d|123456789", "Finger Paint|d|4", "SUSE|s|123456789", "Stack Sans Headline|s|234567", "Elms Sans|s|123456789", "Hi Melody|h|4", "Jersey 20 Charted|d|4", "Ysabeau SC|s|123456789", "Montaga|r|4", "Zhi Mang Xing|h|4", "Frijole|d|4", "IM Fell Double Pica|r|4", "Baloo Paaji 2|d|45678", "Ledger|r|4", "Cutive|r|4", "Sunshiney|h|4", "Mooli|s|4", "Ramsina|r|4", "Sumana|r|47", "Bodoni Moda SC|r|456789", "Carrois Gothic|s|4", "Edu TAS Beginner|h|4567", "Habibi|r|4", "Macondo|d|4", "Faculty Glyphic|s|4", "Qwigley|h|4", "Chicle|d|4", "Peralta|r|4", "Nova Script|d|4", "Timmana|s|4", "Eagle Lake|h|4", "Holtwood One SC|r|4", "Science Gothic|s|123456789", "TASA Orbiter|s|45678", "Mina|s|47", "Atma|d|34567", "Sansation|s|347", "Amethysta|r|4", "Bonheur Royale|h|4", "Phudu|d|3456789", "Esteban|r|4", "Gurajada|s|4", "Menbere|s|1234567", "Bitcount Grid Double|d|123456789", "Noto Serif Malayalam|r|123456789", "Shafarik|d|4", "Mako|s|4", "NTR|s|4", "Stick|s|4", "Kavoon|d|4", "Shalimar|h|4", "Medula One|d|4", "Rubik Dirt|d|4", "Freehand|d|4", "Long Cang|h|4", "Bokor|d|4", "Tiny5|s|4", "Manjari|s|147", "Mukta Vaani|s|2345678", "Wire One|s|4", "Anek Tamil|s|12345678", "IM Fell Great Primer|r|4", "Bellota Text|d|347", "Genos|s|123456789", "Ranchers|d|4", "BhuTuka Expanded One|r|4", "Carattere|h|4", "Goblin One|d|4", "The Nautigal|h|47", "Rasa|r|34567", "The Girl Next Door|h|4", "Poly|r|4", "Rationale|s|4", "Fauna One|r|4", "Short Stack|h|4", "Comme|s|123456789", "Mr De Haviland|h|4", "Sevillana|d|4", "Overlock SC|d|4", "Hubot Sans|s|23456789", "Kurale|r|4", "Lexend Tera|s|123456789", "Anek Gujarati|s|12345678", "Port Lligat Sans|s|4", "Jomolhari|r|4", "Noto Music|s|4", "Asap Sharp|s|123456789", "Baloo Tammudu 2|d|45678", "Ancizar Serif|r|3456789", "Ballet|h|4", "Padauk|s|47", "BIZ UDMincho|r|47", "Doto|s|123456789", "Nova Flat|d|4", "Orienta|s|4", "Lemon|d|4", "Denk One|s|4", "Noto Sans Tai Tham|s|4567", "Delius Unicase|h|47", "Mohave|s|34567", "Fresca|s|4", "Imperial Script|h|4", "Stack Sans Text|s|234567", "Mozilla Text|s|234567", "Libertinus Sans|s|47", "Montenegrin Gothic One|r|4", "Scope One|r|4", "Imprima|s|4", "Noto Serif Telugu|r|123456789", "Miniver|d|4", "Sour Gummy|s|123456789", "IM Fell French Canon|r|4", "Moderustic|s|345678", "Libre Barcode 128 Text|d|4", "Agdasima|s|47", "Just Me Again Down Here|h|4", "Vend Sans|s|34567", "Geom|s|3456789", "Lavishly Yours|h|4", "Libre Barcode 39 Extended Text|d|4", "Crushed|d|4", "Shanti|s|4", "LXGW WenKai TC|h|347", "Raleway Dots|d|4", "Voces|s|4", "Varta|s|34567", "Mea Culpa|h|4", "Gorditas|d|47", "Poltawski Nowy|r|4567", "Momo Trust Sans|s|2345678", "Manuale|r|345678", "Noto Serif Kannada|r|123456789", "Khmer|s|4", "IM Fell DW Pica SC|r|4", "Viaoda Libre|d|4", "Devonshire|h|4", "IBM Plex Sans Thai Looped|s|1234567", "Margarine|d|4", "Oleo Script Swash Caps|d|47", "Tourney|d|123456789", "Grenze|r|123456789", "Happy Monkey|d|4", "Sono|s|2345678", "Climate Crisis|d|4", "Koh Santepheap|r|13479", "Stalemate|h|4", "Gamja Flower|h|4", "Katibeh|d|4", "Joti One|d|4", "Rum Raisin|s|4", "Passions Conflict|h|4", "Mystery Quest|d|4", "Patrick Hand SC|h|4", "Elsie|d|49", "Griffy|d|4", "Jaro|s|4", "Licorice|h|4", "Montserrat Underline|s|123456789", "Sedgwick Ave|h|4", "Comforter|h|4", "Content|d|47", "Notable|s|4", "Stylish|s|4", "Stack Sans Notch|s|234567", "Englebert|s|4", "National Park|s|2345678", "Liter|s|4", "Noto Serif Gujarati|r|123456789", "Neonderthaw|h|4", "Lovers Quarrel|h|4", "Nerko One|h|4", "Unlock|d|4", "Kaisei HarunoUmi|r|457", "Trispace|s|12345678", "Dorsa|s|4", "Srisakdi|d|47", "Alkatra|d|4567", "Playwrite CU|h|1234", "Tsukimi Rounded|s|34567", "Ysabeau|s|123456789", "Playwrite AU SA Guides|h|4", "Tiro Devanagari Sanskrit|r|4", "Solitreo|h|4", "Geostar Fill|d|4", "IM Fell Double Pica SC|r|4", "Zen Tokyo Zoo|d|4", "Londrina Outline|d|4", "Cute Font|d|4", "Asar|r|4", "Miltonian|d|4", "Nova Slim|d|4", "Yeon Sung|d|4", "Edu SA Beginner|h|4567", "Lexend Mega|s|123456789", "Smythe|d|4", "Lugrasimo|h|4", "Castoro Titling|d|4", "Gayathri|s|147", "Cantora One|s|4", "Fontdiner Swanky|d|4", "Galindo|d|4", "Erica One|d|4", "Alike Angular|r|4", "Grape Nuts|h|4", "SN Pro|s|23456789", "WindSong|h|45", "M PLUS 1 Code|m|1234567", "Smokum|d|4", "Atomic Age|d|4", "Baumans|d|4", "Poor Story|d|4", "Playwrite DE Grund|h|1234", "Noto Serif Lao|r|123456789", "Butcherman|d|4", "Jolly Lodger|d|4", "Rubik Moonrocks|d|4", "Gasoek One|s|4", "Playwrite NO|h|1234", "Gwendolyn|h|47", "Beiruti|s|23456789", "Milonga|d|4", "Epunda Sans|s|3456789", "Mozilla Headline|s|234567", "Playwrite VN|h|1234", "Rubik Scribble|d|4", "Gentium Plus|r|47", "Fascinate|d|4", "IM Fell French Canon SC|r|4", "Engagement|h|4", "Noto Sans Gothic|s|4", "Text Me One|s|4", "BBH Hegarty|s|4", "Salsa|d|4", "Paprika|d|4", "Barrio|d|4", "Artifika|r|4", "Mate SC|r|4", "Nokora|s|123456789", "Autour One|d|4", "Encode Sans Semi Expanded|s|123456789", "Big Shoulders Inline|d|123456789", "Sree Krushnadevaraya|r|4", "Big Shoulders Stencil|d|123456789", "Festive|h|4", "Redressed|h|4", "Kotta One|r|4", "Playwrite VN Guides|h|4", "Jacques Francois|r|4", "Carrois Gothic SC|s|4", "Tac One|s|4", "Ramaraja|r|4", "Fuggles|h|4", "Sonsie One|d|4", "Noto Serif Armenian|r|123456789", "Noto Serif Tamil|r|123456789", "Pliant|s|123456789", "Gupter|r|457", "Gemunu Libre|s|2345678", "Yaldevi|s|234567", "Dekko|h|4", "Chiron Sung HK|r|23456789", "Kulim Park|s|23467", "Siemreap|s|4", "Duru Sans|s|4", "Noto Sans Thaana|s|123456789", "Mogra|d|4", "Noto Sans Buhid|s|4", "Winky Sans|s|3456789", "Cagliostro|s|4", "Luxurious Script|h|4", "Noto Sans Canadian Aboriginal|s|123456789", "Stint Ultra Expanded|r|4", "Jim Nightshade|h|4", "Playpen Sans Arabic|h|12345678", "Tillana|d|45678", "Spirax|d|4", "Playwrite AU NSW|h|1234", "Gafata|s|4", "Underdog|d|4", "Wittgenstein|r|456789", "Homenaje|s|4", "IBM Plex Sans Devanagari|s|1234567", "Cascadia Code|s|234567", "Island Moments|h|4", "Noto Sans Mandaic|s|4", "Simonetta|d|49", "Noto Serif Gurmukhi|r|123456789", "Vampiro One|d|4", "Chela One|d|4", "Jacques Francois Shadow|d|4", "Water Brush|h|4", "Yuji Boku|r|4", "Comforter Brush|h|4", "Convergence|s|4", "Noto Serif Khmer|r|123456789", "Cherry Cream Soda|d|4", "Clicker Script|h|4", "Odibee Sans|d|4", "New Tegomin|r|4", "Seymour One|s|4", "Averia Gruesa Libre|d|4", "Chau Philomene One|s|4", "Bilbo|h|4", "Momo Trust Display|s|4", "Anek Odia|s|12345678", "Rubik Wet Paint|d|4", "New Amsterdam|s|4", "Bruno Ace SC|d|4", "Inika|r|47", "Offside|d|4", "Waterfall|h|4", "Baloo Bhaina 2|d|45678", "WDXL Lubrifont JP N|s|4", "Kapakana|h|34", "Tiro Devanagari Marathi|r|4", "Texturina|r|123456789", "Playwrite AR Guides|h|4", "Trykker|r|4", "Miranda Sans|s|4567", "Linden Hill|r|4", "Truculenta|s|123456789", "Arsenal SC|s|47", "Mynerve|h|4", "Bitcount Grid Double Ink|d|123456789", "Ewert|d|4", "Bubbler One|s|4", "Emilys Candy|d|4", "Noto Sans Warang Citi|s|4", "Imbue|r|123456789", "Noto Serif Ethiopic|r|123456789", "Alumni Sans Pinstripe|s|4", "Gveret Levin|h|4", "Edu AU VIC WA NT Hand|h|4567", "Headland One|r|4", "Abyssinica SIL|r|4", "Lakki Reddy|h|4", "Reem Kufi Fun|s|4567", "Condiment|h|4", "Inspiration|h|4", "Nova Round|d|4", "Federant|d|4", "Ruthie|h|4", "Piedra|d|4", "Baskervville SC|r|4567", "Chathura|s|13478", "East Sea Dokdo|h|4", "Ruluko|s|4", "Noto Sans Mongolian|s|4", "Fleur De Leah|h|4", "Noto Sans Osmanya|s|4", "Swanky and Moo Moo|h|4", "Noto Serif Tibetan|r|123456789", "Arbutus|r|4", "Diphylleia|r|4", "Monofett|m|4", "Playwrite US Trad|h|1234", "Tiro Gurmukhi|r|4", "Carme|s|4", "Praise|h|4", "Bungee Hairline|d|4", "Noto Sans Mayan Numerals|s|4", "Bigelow Rules|d|4", "Edu NSW ACT Foundation|h|4567", "Elsie Swash Caps|d|49", "Iceland|d|4", "Fruktur|d|4", "Akt|s|123456789", "Sura|r|47", "Handjet|d|123456789", "Delius Swash Caps|h|4", "Meera Inimai|s|4", "Chocolate Classical Sans|s|4", "LXGW WenKai Mono TC|m|347", "Orbit|s|4", "Pavanam|s|4", "Diplomata|d|4", "Single Day|d|4", "Tilt Prism|d|4", "Felipa|h|4", "Monomakh|d|4", "Playwrite PL|h|1234", "Plaster|d|4", "Sofadi One|d|4", "Ribeye Marrow|d|4", "Noto Sans Javanese|s|4567", "Snippet|s|4", "Noto Sans Sora Sompeng|s|4567", "Sixtyfour|m|4", "Freckle Face|d|4", "Jersey 20|d|4", "Akronim|d|4", "Noto Serif Sinhala|r|123456789", "Iansui|h|4", "Ceviche One|d|4", "Send Flowers|h|4", "Almendra Display|d|4", "Sahitya|r|47", "Grey Qo|h|4", "Manufacturing Consent|d|4", "Loved by the King|h|4", "Sedan SC|r|4", "Beau Rivage|h|4", "Noto Sans Lao Looped|s|123456789", "Playwrite IT Trad|h|1234", "Anek Kannada|s|12345678", "Bitcount Prop Single|d|123456789", "Oi|d|4", "Playpen Sans Hebrew|h|12345678", "Playwrite IN|h|1234", "Maiden Orange|r|4", "Fenix|r|4", "Tulpen One|d|4", "Noto Sans Nabataean|s|4", "Noto Sans Anatolian Hieroglyphs|s|4", "Victor Mono|m|1234567", "Love Light|h|4", "Badeen Display|d|4", "Playwrite IE|h|1234", "Rubik Burned|d|4", "Noto Sans Linear B|s|4", "Ubuntu Sans Mono|m|4567", "Kirang Haerang|d|4", "Jersey 15|d|4", "Joan|r|4", "Caramel|h|4", "Asset|d|4", "My Soul|h|4", "Akaya Kanadaka|d|4", "Alumni Sans Inline One|d|4", "Playwrite FR Trad Guides|h|4", "Noto Serif Myanmar|r|123456789", "Strait|s|4", "Foldit|d|123456789", "Playwrite RO|h|1234", "Momo Signature|s|4", "Anek Gurmukhi|s|12345678", "Estonia|h|4", "Marhey|d|34567", "Babylonica|h|4", "Princess Sofia|h|4", "Shippori Antique B1|s|4", "Gidole|s|4", "Micro 5 Charted|d|4", "Noto Sans Tangsa|s|4567", "Edu NSW ACT Cursive|h|4567", "Noto Sans Tai Viet|s|4", "Rhodium Libre|r|4", "Idiqlat|r|234", "Tauri|s|4", "TASA Explorer|s|45678", "Ancizar Sans|s|123456789", "Nova Oval|d|4", "Sassy Frass|h|4", "Twinkle Star|h|4", "Girassol|d|4", "Libre Caslon Condensed|r|4567", "Nabla|d|4", "Miss Fajardose|h|4", "Rubik Iso|d|4", "Junge|r|4", "Stalinist One|d|4", "Sedan|r|4", "Noto Sans Adlam|s|4567", "Noto Serif Ahom|r|4", "Purple Purse|d|4", "Rubik Puddles|d|4", "Micro 5|d|4", "Smooch|h|4", "Bonbon|h|4", "Redacted|d|4", "Playwrite CA|h|1234", "Akaya Telivigala|d|4", "Cherish|h|4", "Bungee Tint|d|4", "Liu Jian Mao Cao|h|4", "Geist Pixel|d|4", "Passero One|d|4", "Alumni Sans Collegiate One|s|4", "Shizuru|d|4", "Cascadia Mono|s|234567", "IM Fell Great Primer SC|r|4", "Peddana|r|4", "Tapestry|h|4", "Matemasie|s|4", "Estedad|s|123456789", "Port Lligat Slab|r|4", "Stint Ultra Condensed|r|4", "Zen Loop|d|4", "Lunasima|s|47", "Tiro Tamil|r|4", "Alumni Sans SC|s|123456789", "Revalia|d|4", "Noto Sans Cherokee|s|123456789", "Kolker Brush|h|4", "Ole|h|4", "Risque|d|4", "BioRhyme Expanded|r|23478", "Annapurna SIL|r|47", "Playwrite IS|h|1234", "Vibes|d|4", "Noto Serif NP Hmong|r|4567", "Flavors|d|4", "Explora|h|4", "Blaka|d|4", "Marko One|r|4", "Rubik Vinyl|d|4", "Noto Sans Tagalog|s|4", "Syne Tactile|d|4", "Cause|h|123456789", "Trochut|d|47", "Asimovian|s|4", "UoqMunThenKhung|r|4", "Aubrey|d|4", "Noto Sans Pahawh Hmong|s|4", "Edu VIC WA NT Beginner|h|4567", "Grechen Fuemen|h|4", "Noto Sans Nag Mundari|s|4567", "Cossette Titre|s|47", "Noto Sans Carian|s|4", "Protest Guerrilla|d|4", "Romanesco|h|4", "Edu AU VIC WA NT Dots|h|4567", "Jacquard 12|d|4", "Noto Sans Brahmi|s|4", "Jacquarda Bastarda 9|d|4", "Noto Sans Vai|s|4", "Winky Rough|s|3456789", "Triodion|d|4", "Splash|h|4", "Noto Sans Runic|s|4", "Playwrite AU SA|h|1234", "Moo Lah Lah|d|4", "Are You Serious|h|4", "Noto Sans Avestan|s|4", "Noto Sans Batak|s|4", "Noto Sans Syriac|s|123456789", "Noto Sans Egyptian Hieroglyphs|s|4", "Kenia|d|4", "Noto Serif Tangut|r|4", "Coral Pixels|d|4", "Ravi Prakash|d|4", "Lumanosimo|h|4", "Butterfly Kids|h|4", "Ysabeau Infant|s|123456789", "Black And White Picture|d|4", "Noto Sans Old Hungarian|s|4", "Gideon Roman|d|4", "Maname|r|4", "Cossette Texte|s|47", "Rubik Gemstones|d|4", "BBH Bartle|s|4", "Rubik Glitch Pop|d|4", "Tai Heritage Pro|r|47", "Tagesschrift|d|4", "Encode Sans SC|s|123456789", "Ponomar|d|4", "Flamenco|d|34", "Workbench|m|4", "Playwrite GB S|h|1234", "Betania Patmos GDL|h|4", "Slackside One|h|4", "Glass Antiqua|d|4", "Noto Sans Balinese|s|4567", "Noto Serif Balinese|r|4", "Datatype|m|123456789", "Parastoo|r|4567", "Taprom|d|4", "Playwrite AT|h|1234", "Rubik Beastly|d|4", "Noto Sans Tifinagh|s|4", "Labrada|r|123456789", "Rock 3D|d|4", "Geostar|d|4", "Playwrite DK Loopet|h|1234", "LXGW Marker Gothic|s|4", "BBH Bogle|s|4", "Nova Cut|d|4", "Tuffy|s|47", "Playwrite HR|h|1234", "Ruge Boogie|h|4", "Dai Banna SIL|r|34567", "Suravaram|r|4", "Bruno Ace|d|4", "Noto Sans Multani|s|4", "Playwrite MX Guides|h|4", "Redacted Script|d|347", "Sigmar|d|4", "Combo|d|4", "Miltonian Tattoo|d|4", "Noto Sans Marchen|s|4", "Libre Barcode EAN13 Text|d|4", "Playwrite BE VLG|h|1234", "Noto Sans NKo|s|4", "Noto Sans Kaithi|s|4", "Playwrite TZ Guides|h|4", "Playwrite DK Uloopet|h|1234", "Bytesized|s|4", "Noto Sans Cuneiform|s|4", "Noto Sans Sunuwar|s|4", "Noto Sans Takri|s|4", "Noto Sans Coptic|s|4", "Noto Serif Vithkuqi|r|4567", "Kedebideri|s|456789", "Libertinus Serif Display|d|4", "Fascinate Inline|d|4", "Kumar One Outline|d|4", "Agu Display|d|4", "Noto Serif Dogra|r|4", "Savate|s|23456789", "Phetsarath|s|47", "Geomini|s|2345678", "Noto Sans Bhaiksuki|s|4", "Rubik Pixels|d|4", "Rubik Broken Fax|d|4", "Grandiflora One|r|4", "Noto Sans Linear A|s|4", "Playpen Sans Thai|h|12345678", "Playwrite CZ|h|1234", "Noto Serif Toto|r|4567", "Sirivennela|s|4", "Noto Sans Syriac Eastern|s|123456789", "Bitcount|d|123456789", "Finlandica Headline|s|123456789", "Kite One|s|4", "Bahianita|d|4", "Edu SA Hand|h|4567", "Noto Sans Lisu|s|4567", "Palette Mosaic|d|4", "Benne|r|4", "Scoutie Sans|s|2345678", "Playwrite AU TAS|h|1234", "Playwrite AR|h|1234", "Alien Block|d|4", "Noto Sans Cypriot|s|4", "Farsan|d|4", "Ga Maamli|d|4", "Emblema One|d|4", "Playpen Sans Deva|h|12345678", "Flow Rounded|d|4", "Playwrite GB J|h|1234", "Playwrite PT|h|1234", "Keania One|d|4", "Saira Stencil|d|123456789", "Noto Sans Mende Kikakui|s|4", "Buda|d|3", "Pochaevsk|d|4", "Chokokutai|d|4", "Rubik Maze|d|4", "Rubik Maps|d|4", "Exile|d|4", "Playwrite NZ|h|1234", "Ranga|d|47", "Jaini|d|4", "Metal|d|4", "Rubik Doodle Triangles|d|4", "Chilanka|h|4", "Playwrite HR Lijeva|h|1234", "Ingrid Darling|h|4", "Playwrite MX|h|1234", "Allkin|d|4", "Noto Serif Oriya|r|4567", "Noto Sans Medefaidrin|s|4567", "Hanalei|d|4", "Odor Mean Chey|r|4", "Sankofa Display|s|4", "Edu AU VIC WA NT Pre|h|4567", "Noto Sans Bamum|s|4567", "Noto Sans Phoenician|s|4", "Noto Sans Duployan|s|47", "Dhurjati|s|4", "Noto Sans Lydian|s|4", "Noto Sans Grantha|s|4", "SUSE Mono|s|12345678", "Noto Sans Khojki|s|4", "Noto Serif Makasar|r|4", "Nuosu SIL|s|4", "Noto Serif Ottoman Siyaq|r|4", "Noto Sans Mahajani|s|4", "Yuji Hentaigana Akari|h|4", "Playwrite CO|h|1234", "Karla Tamil Upright|s|47", "Noto Sans Inscriptional Pahlavi|s|4", "Bungee Outline|d|4", "Noto Sans Meroitic|s|4", "Noto Traditional Nushu|s|34567", "Noto Sans Newa|s|4", "Sirin Stencil|d|4", "Aref Ruqaa Ink|r|47", "Wavefont|d|123456789", "Rubik Distressed|d|4", "Kumar One|d|4", "Playwrite IS Guides|h|4", "Londrina Sketch|d|4", "Playwrite DE LA|h|1234", "Blaka Ink|d|4", "Rubik Lines|d|4", "Bahiana|d|4", "Noto Sans Imperial Aramaic|s|4", "Mingzat|s|4", "Noto Sans Cham|s|123456789", "Jacquard 12 Charted|d|4", "Libertinus Keyboard|d|4", "Bitcount Prop Double Ink|d|123456789", "Noto Sans Tagbanwa|s|4", "Intel One Mono|m|34567", "Playwrite BR|h|1234", "Playwrite SK|h|1234", "Noto Sans Buginese|s|4", "Playwrite AU QLD|h|1234", "Chiron Hei HK|s|23456789", "Noto Sans Sharada|s|4", "Edu QLD Hand|h|4567", "Preahvihear|s|4", "Playwrite CO Guides|h|4", "Noto Sans NKo Unjoined|s|4567", "Playwrite NZ Guides|h|4", "Londrina Shadow|d|4", "Noto Sans Inscriptional Parthian|s|4", "Noto Serif Todhri|r|4", "Bacasime Antique|r|4", "Noto Sans Ugaritic|s|4", "Alyamama|r|3456789", "BJCree|r|4567", "Bpmf Iansui|h|4", "Playwrite FR Trad|h|1234", "Noto Sans Palmyrene|s|4", "Noto Sans Old South Arabian|s|4", "Noto Sans Deseret|s|4", "Konkhmer Sleokchher|d|4", "Playwrite BE WAL|h|1234", "Updock|h|4", "Noto Sans Miao|s|4", "Wellfleet|r|4", "Caacupe One|d|4", "Libre Barcode 39 Extended|d|4", "Playwrite ID|h|1234", "Noto Sans Siddham|s|4", "Oldenburg|d|4", "Yuyu Short|h|4", "Playwrite ES Deco|h|1234", "Noto Sans Psalter Pahlavi|s|4", "Padyakke Expanded One|r|4", "Noto Znamenny Musical Notation|s|4", "Noto Serif Hentaigana|r|23456789", "Noto Sans Ogham|s|4", "Edu VIC WA NT Hand|h|4567", "Noto Sans Caucasian Albanian|s|4", "Noto Rashi Hebrew|r|123456789", "Playwrite PE|h|1234", "Uchen|r|4", "Playwrite CL|h|1234", "Jersey 10 Charted|d|4", "Chenla|d|4", "Jersey 25 Charted|d|4", "Iosevka Charon Mono|m|3457", "Playwrite DE Grund Guides|h|4", "Playwrite BE WAL Guides|h|4", "Kripa|s|123456789", "GFS Neohellenic|s|47", "Noto Sans Hanifi Rohingya|s|4567", "Tiro Kannada|r|4", "Yuji Hentaigana Akebono|h|4", "Playwrite DE VA|h|1234", "Playwrite GB J Guides|h|4", "Tiro Telugu|r|4", "Noto Sans Old Persian|s|4", "Noto Serif Old Uyghur|r|4", "Playwrite AU VIC Guides|h|4", "Almendra SC|r|4", "Diplomata SC|d|4", "Noto Sans Hatran|s|4", "Noto Sans Kawi|s|4567", "Reem Kufi Ink|s|4", "Noto Sans Saurashtra|s|4", "Jersey 15 Charted|d|4", "Dr Sugiyama|h|4", "Edu VIC WA NT Hand Pre|h|4567", "Noto Sans Syriac Western|s|123456789", "Noto Sans Khudawadi|s|4", "Noto Sans Chorasmian|s|4", "Playwrite US Modern|h|1234", "Bitcount Prop Single Ink|d|123456789", "Jacquarda Bastarda 9 Charted|d|4", "Noto Sans Old Sogdian|s|4", "Sixtyfour Convergence|m|4", "Noto Sans Rejang|s|4", "Bitcount Grid Single Ink|d|123456789", "Noto Sans Nushu|s|4", "Mr Bedfort|h|4", "Noto Sans Soyombo|s|4", "Langar|d|4", "Noto Sans Bassa Vah|s|4567", "Jacquard 24|d|4", "Noto Sans Tamil Supplement|s|4", "Matangi|s|3456789", "Mrs Sheppards|h|4", "Betania Patmos|h|4", "Rubik Microbe|d|4", "Noto Sans Gunjala Gondi|s|4567", "Noto Sans Modi|s|4", "Playwrite IN Guides|h|4", "Yarndings 20 Charted|d|4", "Noto Sans Limbu|s|4", "Noto Sans Pau Cin Hau|s|4", "Playwrite CU Guides|h|4", "Kanchenjunga|s|4567", "Playwrite PT Guides|h|4", "Noto Sans Lycian|s|4", "Betania Patmos In|h|4", "Noto Sans Sundanese|s|4567", "Playwrite CA Guides|h|4", "Noto Sans Sogdian|s|4", "Betania Patmos In GDL|h|4", "Kings|h|4", "Playwrite PE Guides|h|4", "Noto Sans Tai Le|s|4", "Playwrite BR Guides|h|4", "Playwrite ES Deco Guides|h|4", "Playwrite IE Guides|h|4", "Playwrite FR Moderne Guides|h|4", "Playwrite DE LA Guides|h|4", "Playwrite DE VA Guides|h|4", "Valley Sans|s|123456789", "Playwrite ID Guides|h|4", "Playwrite DK Loopet Guides|h|4", "Playwrite GB S Guides|h|4", "Playwrite AU NSW Guides|h|4", "Iosevka Charon|m|3457", "Playwrite IT Moderna Guides|h|4", "Playwrite DE SAS Guides|h|4", "Clarity City|s|123456789", "Playwrite CL Guides|h|4", "Playwrite NL Guides|h|4", "Playwrite HU Guides|h|4", "Playwrite HR Lijeva Guides|h|4", "Playwrite AU TAS Guides|h|4", "Noto Sans Old Italic|s|4", "Playwrite ES Guides|h|4", "Playwrite NO Guides|h|4", "Playwrite CZ Guides|h|4", "Moulpali|s|4", "Noto Sans Shavian|s|4", "Edu AU VIC WA NT Guides|h|4567", "Noto Serif Yezidi|r|4567", "Playwrite NL|h|1234", "Lilex|m|1234567", "M PLUS U|s|123456789", "Noto Sans Yi|s|4", "Galdeano|s|4", "Noto Sans Hanunoo|s|4", "Noto Sans Cypro Minoan|s|4", "Noto Serif Dives Akuru|r|4", "Rubik 80s Fade|d|4", "WDXL Lubrifont TC|s|4", "Noto Sans Vithkuqi|s|4567", "Playwrite ES|h|1234", "Epunda Slab|r|3456789", "Playwrite DE SAS|h|1234", "Hubballi|s|4", "Moirai One|d|4", "Flow Block|d|4", "Libertinus Mono|m|4", "WDXL Lubrifont SC|s|4", "Narnoor|s|45678", "Tirra|s|456789", "Playwrite ZA|h|1234", "Linefont|d|123456789", "Noto Sans Old Permic|s|4", "Noto Sans Glagolitic|s|4", "Gajraj One|d|4", "Noto Sans Nandinagari|s|4", "Amarna|s|1234567", "Jaini Purva|d|4", "Petemoss|h|4", "Playwrite FR Moderne|h|1234", "Danfo|r|4", "Gidugu|s|4", "M PLUS Code Latin|s|1234567", "Bpmf Huninn|s|4", "Playwrite IT Moderna|h|1234", "Strichpunkt Sans|s|456789", "Noto Sans Syloti Nagri|s|4", "Lisu Bosa|r|23456789", "Noto Sans Adlam Unjoined|s|4567", "Noto Sans Osage|s|4", "Noto Sans Old Turkic|s|4", "Edu QLD Beginner|h|4567", "Puppies Play|h|4", "Noto Sans Indic Siyaq Numbers|s|4", "Playwrite NG Modern|h|1234", "Namdhinggo|r|45678", "Ponnala|d|4", "Noto Sans Old North Arabian|s|4", "Hind Mysuru|s|34567", "Bitcount Prop Double|d|123456789", "Playwrite AU VIC|h|1234", "Noto Serif Grantha|r|4", "Warnes|d|4", "Bpmf Zihi Kai Std|s|4", "Noto Sans Wancho|s|4", "Isometra|r|4", "Bitcount Single Ink|d|123456789", "Hibur Mono|m|4", "Noto Sans New Tai Lue|s|4567", "Blaka Hollow|d|4", "Noto Sans Zanabazar Square|s|4", "Bitcount Ink|d|123456789", "Yuyu|h|4", "Bitcount Grid Single|d|123456789", "Playwrite US Trad Guides|h|4", "Playwrite TZ|h|1234", "Noto Sans Masaram Gondi|s|4", "Noto Sans Elymaic|s|4", "Noto Serif Khitan Small Script|r|4", "Kay Pho Du|r|4567", "Edu NSW ACT Hand Pre|h|4567", "Jacquard 24 Charted|d|4", "Noto Sans SignWriting|s|4", "Noto Sans Tirhuta|s|4", "Noto Sans Lepcha|s|4", "Noto Sans Kayah Li|s|4567", "Noto Sans Mro|s|4", "Noto Sans PhagsPa|s|4", "Noto Sans Manichaean|s|4", "Playwrite PL Guides|h|4", "Yarndings 20|d|4", "Yarndings 12 Charted|d|4", "Playwrite AU QLD Guides|h|4", "Playwrite RO Guides|h|4", "Playwrite DK Uloopet Guides|h|4", "Playwrite US Modern Guides|h|4", "Playwrite IT Trad Guides|h|4", "Playwrite NZ Basic Guides|h|4", "Playwrite AT Guides|h|4", "Playwrite NG Modern Guides|h|4", "Playwrite HR Guides|h|4", "Playwrite ZA Guides|h|4", "Playwrite BE VLG Guides|h|4", "Edu AU VIC WA NT Arrows|h|4567"], O = {
  Arial: "Arial, Helvetica, sans-serif",
  Helvetica: "Helvetica, Arial, sans-serif",
  Verdana: "Verdana, Geneva, sans-serif",
  Tahoma: "Tahoma, Verdana, sans-serif",
  "Trebuchet MS": "'Trebuchet MS', Helvetica, sans-serif",
  Georgia: "Georgia, 'Times New Roman', serif",
  "Times New Roman": "'Times New Roman', Times, serif",
  "Courier New": "'Courier New', Courier, monospace"
}, Ce = { s: "Sans serif", r: "Serif", d: "Display", h: "Handwriting", m: "Monospace" }, Me = { s: "Arial", r: "Georgia", d: "Arial", h: "Georgia", m: "Courier New" };
let we;
const Oe = () => we ||= new Map(Pe.map((e, a) => {
  const [r, n, o] = e.split("|");
  return [r, { family: r, category: Ce[n], fallback: Me[n], weights: [...o].map((t) => Number(t) * 100), rank: a }];
})), M = (e) => Oe().get(e) || null, B = (e) => Object.hasOwn(O, e), Be = ["Helvetica", "Arial", "Helvetica Neue", "Arial Black", "Impact", "Verdana", "Tahoma", "Trebuchet MS", "Segoe UI", "Roboto", "Geneva", "Georgia", "Times New Roman", "Times", "Courier New", "Courier", "sans-serif", "serif", "monospace", "system-ui"];
new Map(Be.map((e) => [e.toLowerCase(), e]));
const Ve = (e) => typeof e == "string" && (B(e) || !!M(e)), Te = (e) => /^[A-Za-z][A-Za-z0-9-]*$/.test(e) ? e : `'${e}'`;
function Ze(e, a) {
  if (B(e)) return O[e];
  const r = M(e);
  return r ? `${Te(e)}, ${O[B(a) ? a : r.fallback]}` : null;
}
function Ye(e, a = [400, 700]) {
  const r = M(e);
  if (!r) return null;
  const n = (t) => r.weights.reduce((i, s) => Math.abs(s - t) < Math.abs(i - t) ? s : i, r.weights[0]), o = [...new Set(a.map(n))].sort((t, i) => t - i);
  return `https://fonts.googleapis.com/css2?family=${encodeURIComponent(e).replace(/%20/g, "+")}:wght@${o.join(";")}&display=swap`;
}
function Je(e) {
  const a = /* @__PURE__ */ new Set(), r = (n) => {
    if (!n || typeof n != "object") return;
    if (Array.isArray(n)) {
      n.forEach(r);
      return;
    }
    const o = n.text_style?.fontFamily;
    typeof o == "string" && M(o) && a.add(o);
    for (const t of Object.values(n)) t && typeof t == "object" && r(t);
  };
  for (const n of e?.blocks || []) r(n.fields);
  return [...a];
}
const Ge = { fontWeight: ["normal", "bold"], fontStyle: ["normal", "italic"], textDecoration: ["none", "underline"], textTransform: ["none", "uppercase", "lowercase", "capitalize"], textAlign: ["left", "center", "right", "justify"], direction: ["ltr", "rtl"], buttonWidth: ["auto", "full"] }, J = ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"], Le = { innerPaddingY: [4, 30], innerPaddingX: [0, 60] }, xe = ["boxBorderStyle", "boxBorderWidth", "boxBorderColor", "boxPaddingY", "boxPaddingX"];
[...xe, ...J, ...Object.keys(Le), ...Object.keys(Ge)];
const qe = ["textAlign", "imageWidth", "borderRadius", ...J, "showOn", "plated"], Xe = [16, 1200];
function Qe(e = {}, a = null, r = null) {
  if (!e.boxBorderStyle && e.boxPaddingY === void 0 && e.boxPaddingX === void 0) return "";
  const n = Ae(r, e.boxBorderColor) || a;
  return `display:inline-block;${e.boxBorderStyle ? `border:${e.boxBorderWidth ?? 1}px ${e.boxBorderStyle} ${/^#[0-9a-f]{6}$/i.test(n || "") ? n : "currentColor"};` : ""}padding:${e.boxPaddingY ?? 10}px ${e.boxPaddingX ?? 20}px;`;
}
const H = q, Re = { id: "text", kind: "select", text: "text", image: "image", label: "text", url: "link", height: "number" }, De = (e, a) => Object.prototype.hasOwnProperty.call(e, a), _ = (e) => e !== null && typeof e == "object" && !Array.isArray(e), Ee = (e) => structuredClone(e);
function ve(e) {
  const a = /^ueds_layout_([1-6])$/.exec(e?.key || "")?.[1];
  if (!a || !Array.isArray(e.fields)) return [];
  const r = e.fields.filter((o) => /^column_\d+$/.test(o?.key || ""));
  if (r.length !== Number(a)) return [];
  const n = Array.from({ length: Number(a) }, (o, t) => r.find((i) => i.key === `column_${t + 1}`));
  return n.some((o) => {
    if (!o || o.type !== "list" || o.max_items !== 12 || !Array.isArray(o.item_fields) || Object.entries(Re).some(([s, d]) => o.item_fields.filter((l) => l.key === s && l.type === d).length !== 1)) return !0;
    const t = o.item_fields.find((s) => s.key === "kind").options, i = Array.isArray(t) ? t.map((s) => typeof s == "object" ? s?.value : s) : [];
    return i.length !== H.length || H.some((s) => !i.includes(s));
  }) ? [] : n;
}
function ea(e, a = {}) {
  const r = ve(e);
  if (!r.length || !_(a)) return [];
  const n = [], o = /* @__PURE__ */ new Set(), t = (s) => typeof s != "string" || !s.trim() || s.length > 100 || s !== s.trim() || o.has(s) ? !1 : (o.add(s), !0), i = (s, d = !1) => Array.isArray(s) && s.length <= 12 && s.every((l) => !_(l) || !X.includes(l.kind) || !t(l.id) ? !1 : Q.includes(l.kind) ? d && ee(l.kind) || ae(l.kind, l.content).errors.length ? !1 : l.kind !== "nested" || l.content.columns.every((h) => t(h.id) && i(h.items, !0)) : !0);
  for (const s of r) {
    const d = De(a, s.key) && a[s.key] !== void 0 ? a[s.key] : s.default ?? [];
    if (!i(d)) return [];
    n.push({ key: s.key, field: s, items: Ee(d) });
  }
  return n;
}
const f = 120, Ie = 40, Fe = Object.freeze(["square", "edge", "sections"]), He = 12, _e = Object.freeze({ desktop: 16, phone: 12 }), y = (e, a) => Number.isInteger(e) && e >= 0 && e <= a ? e : null;
function je(e) {
  if (e == null) return { value: null };
  if (typeof e != "object" || Array.isArray(e)) return { value: null, error: "Space above must be a number of pixels." };
  const a = y(e.desktop, f);
  if (a === null) return { value: null, error: `Space above must be a whole number of pixels from 0 to ${f}.` };
  if (e.phone === void 0 || e.phone === null) return { value: { desktop: a } };
  const r = y(e.phone, f);
  return r === null ? { value: null, error: `Space above on phones must be a whole number of pixels from 0 to ${f}.` } : { value: { desktop: a, phone: r } };
}
function aa(e = {}) {
  const a = e.layout || {}, r = Fe.includes(a.corners) ? a.corners : "square", n = y(a.section_gap, f), o = y(a.section_gap_mobile, f), t = r === "sections" ? _e : null;
  let i = n === null && o === null ? null : { desktop: n ?? t?.desktop ?? 0, phone: o ?? n };
  !i && t && (i = { ...t });
  const s = y(a.corner_radius, Ie) ?? He;
  return { space: i, corners: r, radius: s };
}
function ra(e, a, r) {
  if (a === 0) return null;
  const n = je(e?.spaceAbove).value;
  return n ? { desktop: n.desktop, phone: n.phone ?? n.desktop } : r.space;
}
const Ke = Object.freeze(["top", "right", "bottom", "left"]), na = Object.freeze({ top: "t", right: "r", bottom: "b", left: "l" }), j = (e) => e.charAt(0).toUpperCase() + e.slice(1);
function K(e, a) {
  if (e == null) return { sides: {} };
  if (typeof e != "object" || Array.isArray(e)) return { error: `${j(`${a}padding`)} must be a number of pixels for each side.` };
  const r = {};
  for (const n of Ke) {
    if (e[n] === void 0 || e[n] === null) continue;
    const o = y(e[n], f);
    if (o === null) return { error: `${j(`${a}${n} padding`)} must be a whole number of pixels from 0 to ${f}.` };
    r[n] = o;
  }
  return { sides: r };
}
function oa(e) {
  if (e == null) return { value: null };
  if (typeof e != "object" || Array.isArray(e)) return { value: null, error: "Padding must be a number of pixels for each side." };
  const a = K(e, "");
  if (a.error) return { value: null, error: a.error };
  const r = K(e.phone, "phone ");
  if (r.error) return { value: null, error: r.error };
  const n = { ...a.sides, ...Object.keys(r.sides).length ? { phone: r.sides } : {} };
  return { value: Object.keys(n).length ? n : null };
}
const sa = (e) => e?.editing?.locked === !0;
export {
  m as B,
  le as D,
  Xe as I,
  qe as L,
  Ke as P,
  na as S,
  je as a,
  sa as b,
  oa as c,
  ze as d,
  F as e,
  ce as f,
  Ye as g,
  P as h,
  oe as i,
  G as j,
  Ve as k,
  ea as l,
  B as m,
  We as n,
  Ze as o,
  x as p,
  aa as q,
  Ae as r,
  Ue as s,
  Qe as t,
  ra as u,
  Je as v,
  M as w
};
