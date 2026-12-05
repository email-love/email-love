import { c as Qe, t as Je, a as et, i as Le, p as Re, e as tt, u as nt, b as st, h as rt, d as ot, w as it, M as W, f as lt, r as at, s as ct } from "./render-CVZ6HuWX.js";
import { e as ut, p as ft } from "./edsContent-B48V_YkK.js";
import { p as ht, O as dt } from "./words-D3WQPwjb.js";
import { createDesignSystem as pt } from "../design-system.js";
import { i as gt, c as mt, a as bt } from "./edsComponentEditing-DydNMWqO.js";
const pe = ["braze", "iterable", "sfmc", "customerio", "marketo", "beehiiv", "dotdigital", "html"], wt = [
  "klaviyo",
  "mailchimp",
  "hubspot",
  "customerio",
  "sendgrid",
  "brevo",
  "activecampaign",
  "moengage",
  "mailjet",
  "postmark",
  "pardot",
  "airship",
  "sailthru",
  "emarsys",
  "mailerlite",
  "mailerliteclassic",
  "blueshift",
  "netcore",
  "sendx",
  "onesignal",
  "acoustic",
  "zeta",
  "insider"
], ge = [...pe, ...wt.filter((e) => !pe.includes(e))], Ce = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"], yt = /\{\{@([^@{}]+)@\}\}/g;
function kt(e, t = []) {
  const n = new Set(t.map((r) => r.label));
  return [...new Set([...String(e || "").matchAll(yt)].map((r) => r[1]))].filter((r) => !n.has(r));
}
function $t(e = {}, t = {}) {
  const n = {};
  for (const r of Ce) {
    const o = t && r in t ? t[r] : e?.[r];
    o != null && String(o).trim() && (n[r] = String(o).trim());
  }
  return n;
}
const St = /^bp_[a-z0-9]{8,24}$/;
function xt(e) {
  function t(s) {
    if (!s || !Array.isArray(s.blocks)) throw new e(422, "document.blocks must be an array");
    if (s.blocks.length > 60) throw new e(422, "An email can have at most 60 blocks");
    return {
      format: "eds-email/1",
      subject: String(s.subject || "").slice(0, 300),
      preheader: String(s.preheader || "").slice(0, 300),
      ...ge.includes(s.esp) ? { esp: s.esp } : {},
      // Which account on that platform: for what's offered and what Share lists first. Exports don't read it.
      ...ge.includes(s.esp) && gt(s.espAccount) ? { espAccount: s.espAccount } : {},
      .../^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(String(s.lang || "")) ? { lang: String(s.lang) } : {},
      ...["auto", "ltr", "rtl"].includes(s.dir) ? { dir: s.dir } : {},
      ...St.test(String(s.brandProfile || "")) ? { brandProfile: String(s.brandProfile) } : {},
      ...s.forceLight === !0 ? { forceLight: !0 } : {},
      // Real headings: which section's headline is a heading (render.js numbers them H1, then H2, in order).
      ...n(s.headings) ? { headings: n(s.headings) } : {},
      // Email settings › Content background: behind transparent rows. Absent, it follows the design system's.
      ...ut(s) ? { contentBackground: s.contentBackground } : {},
      ...s.utm && typeof s.utm == "object" ? { utm: Object.fromEntries(Ce.filter((i) => i in s.utm).map((i) => [i, String(s.utm[i] ?? "").replace(/"/g, "").slice(0, 255)])) } : {},
      blocks: s.blocks.map((i, l) => ({
        id: String(i.id || `b${l + 1}`).slice(0, 40),
        component: String(i.component || ""),
        version: parseInt(i.version, 10) || 1,
        fields: i.fields && typeof i.fields == "object" ? i.fields : {},
        ...u(i),
        ...r(i),
        ...o(i)
      }))
    };
  }
  function n(s) {
    if (!s || typeof s != "object" || Array.isArray(s)) return null;
    const i = Object.entries(s).filter(([l, a]) => /^[\w-]{1,40}$/.test(l) && typeof a == "string" && /^[\w-]{1,64}$/.test(a)).slice(0, 60);
    return i.length ? Object.fromEntries(i) : null;
  }
  function r(s) {
    const { value: i, error: l } = bt(s.spaceAbove);
    if (l) throw new e(422, l);
    return i ? { spaceAbove: i } : {};
  }
  function o(s) {
    const { value: i, error: l } = mt(s.padding);
    if (l) throw new e(422, l);
    return i ? { padding: i } : {};
  }
  function u(s) {
    const { value: i, error: l } = Qe(s.showWhen);
    if (l) throw new e(422, l);
    return i ? { showWhen: i } : {};
  }
  return t;
}
class vt extends Error {
  constructor(t, n) {
    super(n), this.name = "DocumentError", this.status = t;
  }
}
const jt = xt(vt), Te = 102 * 1024, _t = Te * 0.85, Pe = (e) => e > Te ? "over" : e > _t ? "near" : null, me = (e) => Math.max(1, Math.round(e / 1024));
function At(e, { about: t = !1 } = {}) {
  const n = Pe(e), r = `${t ? "about " : ""}${me(e)} KB`;
  return n === "over" ? `The email is ${r}; Gmail cuts off anything over 102 KB` : n === "near" ? `The email is ${r}, close to Gmail's 102 KB limit` : `${t ? "About " : ""}${me(e)} KB, well under Gmail's 102 KB limit`;
}
const Ot = String.raw`(?<![[%\w])\[(?![[\s])([A-Z][A-Za-z0-9 '’&/+.,-]{0,40}?)(?::\s*([^\[\]\n]{1,120}?))?\](?![\[\](])`, Et = new RegExp(Ot, "g"), Lt = 2e4;
function oe(e) {
  return [...String(e ?? "").slice(0, Lt).replace(/<[^<>]{0,2000}>/g, " ").matchAll(Et)].map((n) => ({ text: n[0], label: n[1].trim(), hint: (n[2] || "").trim() }));
}
function ie(e, t = 6) {
  const n = /* @__PURE__ */ new Map();
  for (const o of e) {
    const u = /^(.*?)\s*(\d{1,2})$/.exec(String(o).trim()), s = u ? u[1] : String(o).trim();
    s && (n.has(s) || n.set(s, /* @__PURE__ */ new Set()), u && n.get(s).add(Number(u[2])));
  }
  const r = [...n].map(([o, u]) => {
    if (!u.size) return o;
    const s = [...u].sort((l, a) => l - a), i = s.every((l, a) => !a || l === s[a - 1] + 1);
    return s.length === 1 ? `${o} ${s[0]}` : i ? `${o} ${s[0]}–${s.at(-1)}` : `${o} ${s.join(", ")}`;
  });
  return r.length > t ? [...r.slice(0, t), `${r.length - t} more`].join(", ") : r.join(", ");
}
function Rt(e) {
  for (const t of [e?.category, e?.zone]) if (t === "header" || t === "footer") return t;
  return "body";
}
const Ct = /unsubscribe|opt[\s-]?out|all rights reserved|©|&copy;|\(c\)\s*\d{4}|copyright|you(?:'|’| a)re receiving|you received this|receiving (?:this|these) emails?|no longer (?:wish|want) to receive|(?:email|manage|update) (?:your |my )?(?:email |subscription )?preferences|preference cent(?:er|re)|\{\{@@(?:unsubscribe|preferences)@@\}\}/i, Tt = /designed by|written by|made with love|promo(?:tion)?(?: code)? (?:is )?(?:valid|ends|expires|must|applies)|offer (?:is )?(?:valid|ends|expires)|exclusions apply|\bterms\b|\blegal\b|privacy/i, Pt = /\b\d{1,5}\s+(?:[A-Z0-9][\w.'’-]*\s+){1,4}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Suite|Ste|Place|Pl|Court|Ct|Parkway|Pkwy|Highway|Hwy)\.?,|\b[Pp]\.?\s?[Oo]\.?\s+[Bb]ox\s+\d+/, Nt = /\b[A-Z]{2},?\s+\d{5}(?:-\d{4})?\b/, zt = /\b[\w.+-]{1,64}@[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63})*\.[a-z]{2,24}\b|mailto:/i, Ne = 30, V = /facebook|instagram|twitter|tiktok|youtube|linkedin|pinterest|threads|snapchat|spotify|discord|social/i, be = (e) => String(e ?? "").replace(/\s+/g, " ").trim();
function It({ text: e = "", navLabels: t = [], logo: n = !1, social: r = !1, contentPictures: o = 0, headline: u = !1 } = {}) {
  const s = be(e).slice(0, 4e4), i = new Set(t.map((l) => be(l).toLowerCase()).filter((l) => l && l.length <= Ne));
  return {
    legal: Ct.test(s),
    print: Tt.test(s) || Pt.test(s) || Nt.test(s) || zt.test(s),
    nav: i.size >= 3,
    logo: !!n,
    social: !!r,
    content: o > 0 || !!u
  };
}
function Mt(e, { atEnd: t = !1 } = {}) {
  return e.legal || e.print && (e.logo || e.nav || e.social) ? !0 : t ? e.print || e.social || e.nav || e.logo && !e.content : (e.print || e.social) && !e.content;
}
const Bt = (e) => e.logo && e.nav && !e.legal && !e.print && !e.social, Ut = (e) => e.legal && (e.logo || e.nav || e.social), Dt = /\{\{|\{%|%%|\*\||\[\[/, we = /logo|wordmark|brand ?mark/i, Wt = /\/eds2-assets\/(?:social\/|ueds\/icons\/|ueds\/images\/(?:heart|icon-48|logo-dark|logo-light|social-[a-z]+)\.png)/i, ce = 64, Ft = 400, Gt = /button|cta/i, N = (e) => !!e && typeof e == "object" && !Array.isArray(e), G = (e) => {
  const t = String(e ?? "").slice(0, 2e4), n = t.lastIndexOf(">") + 1;
  return (t.slice(0, n).replace(/<[^>]+>/g, " ") + t.slice(n)).replace(/&nbsp;|&#160;/gi, " ").replace(/&copy;|&#169;/gi, "©").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
}, Kt = (e) => e?.editing?.locked === !0;
function ze(e, t, n) {
  return { ...Object.fromEntries((e?.fields || []).filter((o) => o.default !== void 0).map((o) => [o.key, et(structuredClone(o.default), n)])), ...N(t) ? t : {} };
}
const Q = (e, t) => new RegExp(`\\s${t}="([^"]*)"`, "i").exec(e)?.[1];
function J(e, t) {
  if (e == null) return null;
  const n = /^\s*(\d+(?:\.\d+)?)\s*(?:px)?\s*$/i.exec(e);
  if (n) return Number(n[1]) || null;
  const r = /^\s*\{\{\s*([\w]+)\s*\}\}\s*px\s*$/i.exec(e), o = r && Number(t?.[r[1]]);
  return o > 0 ? o : null;
}
function Ie(e, t, n) {
  const r = String(e?.template || ""), o = Number(n?.layout?.width) > 0 ? Number(n.layout.width) : 600, u = (f) => {
    const g = r.lastIndexOf("<mj-column", f), y = r.lastIndexOf("<mj-section", f);
    if (g < 0 || g < y) return null;
    const p = Q(r.slice(g, r.indexOf(">", g) + 1), "width");
    if (p && /%\s*$/.test(p)) return Math.round(o * parseFloat(p) / 100) || null;
    if (p) return J(p, t);
    const b = r.indexOf("</mj-section>", f), c = (r.slice(Math.max(y, 0), b < 0 ? void 0 : b).match(/<mj-column\b/g) || []).length;
    return c > 1 ? Math.round(o / c) : null;
  }, s = Je(r).elements.filter((f) => f.tag === "mj-image").map((f) => ({ keys: f.keys, tag: r.slice(f.start, f.open), start: f.start })), i = (f, g) => {
    const y = s.find((b) => f.every((c) => b.keys.includes(c))) || s.find((b) => b.keys.includes(f.at(-1)));
    return { width: (y ? J(Q(y.tag, "width"), t) ?? u(y.start) : null) ?? g ?? null, height: y ? J(Q(y.tag, "height"), t) : null };
  }, l = (f) => new RegExp(`background-url="\\{\\{\\{?\\s*${String(f).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.src\\s*\\}?\\}\\}"`).test(r), a = [], h = (f, g, y, p, b = null, c = {}) => {
    N(g) && typeof g.src == "string" && g.src.trim() && a.push({ field: f, value: g, put: y, ...p, list: b, slot: c.slot || f.key, item: c.item || null, index: c.index ?? null, background: !!c.background });
  }, m = (e?.fields || []).filter((f) => f.type === "list" && /^column_\d$/.test(f.key)).length;
  for (const f of e?.fields || []) {
    const g = t?.[f.key];
    if (f.type === "image")
      h(f, g, (y) => {
        t[f.key] = y;
      }, l(f.key) ? { width: o, height: null } : i([f.key]), null, { background: l(f.key) });
    else if (f.type === "list" && Array.isArray(g)) {
      const y = m > 1 && /^column_\d$/.test(f.key) ? m : Math.min(Math.max(g.length, 1), 3), p = Math.round(o / y);
      g.forEach((b, c) => {
        if (N(b)) {
          for (const d of f.item_fields || [])
            d.type !== "image" || b.kind && b.kind !== "image" || h({ ...d, locked: f.locked || d.locked }, b[d.key], (w) => {
              b[d.key] = w;
            }, i([f.key, d.key], p), f, { slot: `${f.key}.${c}.${d.key}`, item: b, index: c });
          if (b.kind === "nested" && Array.isArray(b.content?.columns))
            for (const d of b.content.columns) for (const w of Array.isArray(d?.items) ? d.items : [])
              N(w) && w.kind === "image" && h({ key: "image", type: "image", locked: f.locked }, w.image, (k) => {
                w.image = k;
              }, { width: Math.round(p / b.content.columns.length), height: null }, f, { slot: `${f.key}.${c}.image`, index: c });
          if (b.kind === "carousel" && Array.isArray(b.content?.images))
            for (const d of b.content.images) N(d) && h({ key: "images", type: "image", locked: f.locked }, d, (w) => {
              for (const k of Object.keys(d)) k in w || delete d[k];
              Object.assign(d, w);
            }, { width: p, height: null }, f, { slot: `${f.key}.${c}.images`, index: c });
        }
      });
    }
  }
  return a;
}
const Ht = (e) => new Set(["logo", "logo_on_dark"].map((t) => e?.[t]?.src).filter((t) => typeof t == "string" && t.trim()).map((t) => t.trim()));
function K(e, t) {
  const { field: n, value: r, width: o } = e;
  if (typeof n?.default?.src == "string" && /^\$tokens\.logo/.test(n.default.src) || Ht(t).has(String(r?.src || "").trim()) || we.test(`${n?.key || ""} ${n?.label || ""}`)) return !0;
  if (o == null || o > Ft) return !1;
  const u = String(r?.alt || "").trim().toLowerCase(), s = String(t?.logo?.alt || "").trim().toLowerCase();
  return we.test(u) || s.length > 1 && u === s;
}
function qt(e, t) {
  const n = String(e.value?.src || "").trim();
  return !n || Dt.test(n) || e.field?.locked ? !0 : Le(n) ? !1 : Wt.test(n) || K(e, t) || e.width != null && e.width <= ce;
}
function Zt(e, t) {
  if (!e || Kt(e)) return [];
  const n = ze(e, {}, t);
  return X(e, n, t).chrome ? [] : Ie(e, n, t).filter((r) => !qt(r, t) && !r.background).map((r) => ({ slot: r.slot, ...r.width ? { width: r.width } : {}, ...r.height ? { height: r.height } : {} }));
}
function ye(e) {
  const t = [], n = String(e ?? "").slice(0, 2e4), r = n.toLowerCase();
  for (let o = 0; t.length < 50; ) {
    const u = r.indexOf("<a", o);
    if (u < 0) break;
    const s = n.indexOf(">", u), i = s < 0 ? -1 : r.indexOf("</a>", s);
    if (i < 0) break;
    t.push(G(n.slice(s + 1, i))), o = i + 4;
  }
  return t;
}
const Xt = (e) => {
  const t = String(e.value?.alt || "").trim();
  return t.length > 0 && t.length <= Ne && e.height != null && e.height <= 80 && (e.width == null || e.width >= e.height * 2);
}, Yt = (e) => e.height != null && e.height <= 100 && e.width != null && e.width >= e.height * 4;
function Vt(e, t, n, r) {
  let o = "", u = 0, s = !1, i = !1;
  const l = [], a = (f, g) => {
    for (const y of f || []) {
      const p = g?.[y.key], b = `${y.key} ${y.label || ""}`;
      if ((y.type === "text" || y.type === "rich_text") && typeof p == "string") {
        const c = G(p);
        o += ` ${c}`, l.push(...ye(p)), Gt.test(b) && c && (u++, l.push(c)), /head|title/i.test(b) && c && (s = !0);
      } else y.type === "link" && typeof p == "string" ? (/\{\{@@(?:unsubscribe|preferences)@@\}\}/.test(p) && (o += " unsubscribe"), V.test(`${b} ${p}`) && (i = !0)) : y.type === "image" && V.test(`${b} ${p?.alt || ""}`) ? i = !0 : y.type === "list" && Array.isArray(p) && p.slice(0, 50).forEach((c) => {
        N(c) && (c.kind === "social" && (i = !0), c.kind === "button" && String(c.label || "").trim() && (u++, l.push(String(c.label))), a(y.item_fields, c));
      });
    }
  };
  a(e?.fields, t);
  const h = String(e?.template || "").slice(0, 5e4).replace(/\{\{[^{}]*\}\}\}?/g, " ");
  o += ` ${G(h)}`, l.push(...ye(h)), /<mj-social\b/i.test(h) && (i = !0), /<mj-button\b/i.test(h) && u++;
  let m = 0;
  for (const f of r) {
    const g = G(f.value?.alt);
    g && (o += ` ${g}`), V.test(g) && (i = !0), !(K(f, n) || f.width != null && f.width <= ce) && (Xt(f) ? l.push(f.value.alt) : Yt(f) || m++);
  }
  return { text: o.replace(/\s+/g, " ").trim(), navLabels: l, buttons: u, social: i, headline: s, contentPictures: m };
}
function X(e, t, n) {
  const r = String(e?.name || ""), o = Rt(e), u = Ie(e, t, n), s = [e?.source?.role, e?.source?.emails?.kind], i = o === "header" || /^\s*(?:header|logo|masthead|pre-?header)\b/i.test(r) || s.includes("header"), l = u.some((w) => K(w, n)) || /\{\{\{?\s*tokens\.logo/.test(String(e?.template || "")) || i && u.some((w) => !w.list), a = Vt(e, t, n, u), h = It({ ...a, logo: l }), m = /^\s*footer\b/i.test(r) || s.includes("footer"), f = m || o === "footer" || s.includes("footer_part"), g = !i && (f || Mt(h)), y = !i && !g && Bt(h), p = g && !s.includes("footer_part") && Ut(h), b = l && u.every((w) => K(w, n) || w.width != null && w.width <= ce), c = !g && !y && (i || b && !a.buttons && a.text.length <= 160), d = !u.length && !a.buttons && a.text.length <= 160;
  return {
    header: c,
    footer: p,
    footerPart: g && !p,
    run: g,
    logoAndLinks: y,
    thin: d,
    logo: l,
    chrome: c || g || y,
    strength: m ? 2 : o === "footer" ? 1 : 0
  };
}
const ke = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)", $e = "\\d{1,2}(?:st|nd|rd|th)?", Qt = new RegExp(`\\b${ke}\\.?\\s+${$e}(?:\\s*(?:[-–—]|to|through|thru)\\s*(?:${ke}\\.?\\s+)?${$e})?(?:,?\\s+\\d{4})?\\b|(?<![\\d/])\\b\\d{1,2}\\/\\d{1,2}(?:\\/\\d{2,4})?\\b(?!\\/)`, "gi"), Jt = (e) => [...new Set([...String(e ?? "").slice(0, 2e4).matchAll(Qt)].map((t) => t[0].replace(/\s+/g, " ").trim()))], Me = /\{\{|\{%|%%|\*\||\[\[/, ee = (e) => {
  try {
    const t = new URL(e);
    return t.protocol === "https:" || t.protocol === "http:" ? t.hostname.toLowerCase() : null;
  } catch {
    return null;
  }
}, te = (e) => String(e || "").replace(/^www\./, "");
function en(e) {
  const t = [], n = String(e ?? "").slice(0, 2e5);
  for (const r of n.matchAll(/https?:\/\/[^\s"'<>)\]]+/gi)) t.push(r[0].replace(/[.,;:!?]+$/, ""));
  for (const r of n.matchAll(/(?:^|[\s(@"'“])((?:www\.)?[a-z0-9][a-z0-9-]{0,62}\.(?:com|co|io|net|org|shop|store|us|ca|co\.uk|com\.au|de|fr|nl|ie|nz|eu))\b(?![-@\w]|\.\w)/gi)) t.push(`https://${r[1].toLowerCase()}`);
  return t;
}
const ue = /* @__PURE__ */ new Set(["the", "and", "for", "with", "our", "your", "new", "in", "of", "on", "to", "a", "an"]), j = (e) => String(e ?? "").toLowerCase().replace(/&amp;/g, "&").replace(/[’']/g, "").replace(/[^\p{L}\p{N}&]+/gu, " ").trim(), H = (e) => {
  try {
    return j(decodeURIComponent(String(e).split("/").filter(Boolean).pop() || "").replace(/[-_]+/g, " "));
  } catch {
    return "";
  }
}, Be = /(?:^|[\s/_-])(?:privacy|terms|unsubscribe|preferences|optout|login|logout)(?:$|[\s/?#_-])/i, tn = (e) => {
  if (typeof e != "string" || e.length > 2048 || /[\s<>"'\\\x00-\x1f]|%0[ad]/i.test(e) || Me.test(e)) return null;
  try {
    const t = new URL(e);
    return decodeURI(e), /^https?:$/.test(t.protocol) && !t.username && !t.password && t.hostname.includes(".") && !/(?:^|\.)(?:localhost|invalid|test)$/.test(t.hostname) ? t : null;
  } catch {
    return null;
  }
};
function Se(e, t = () => !1) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e.slice(0, 12)) {
    const o = String(r ?? "").slice(0, 6e4);
    let u = 0;
    for (const s of o.matchAll(/https?:\/\/[^\s"'<>)\]]+/gi)) {
      const i = o.slice(Math.max(u, s.index - 350), s.index);
      u = s.index + s[0].length;
      const l = s[0].replace(/[.,;:!?]+$/, ""), a = tn(l);
      if (!a || t(l) && /\/(?:products?|collections?|shop|category|categories|c)\//i.test(a.pathname) || Be.test(a.pathname) || /\.(?:png|jpe?g|gif|webp|svg|ico)(?:$|[?#])/i.test(l)) continue;
      const h = i.replace(/(^|[\r\n])[ \t]*(?:[-*+][ \t]+|\d{1,3}[.)][ \t]+)/g, "$1").split(/[.!?](?=\s)|[\r\n]/).map((g) => g.trim()).filter(Boolean);
      let m = h.at(-1) || "";
      /^(?:(?:button|cta|article|story|event|order|registration|workspace|destination|link)\s+)*(?:url|link|destination)\s*:?[\s([]*$/i.test(m) ? m = `${h.at(-2) || ""} ${m}` : /^(?:(?:button|cta)\s*[:=]?\s*)?["']?(?:read more|learn more|read (?:story|article)(?: \d+)?|view details)["']?\s*:?[\s([]*$/i.test(m) ? m = `${h.at(-2) || ""} ${m}` : /^its\s+(?:url|link|destination)\b/i.test(m) && ((h.at(-2) || "").match(/\b(?:button|cta)\s+(?:label|text)\s*:/gi) || []).length === 1 && /\b(?:button|cta)\s+(?:label|text)\s*:\s*(?:'[^']{1,120}'|"[^"]{1,120}"|“[^”]{1,120}”)\s*$/i.test(h.at(-2)) && (m = `${h.at(-2)} ${m}`);
      const f = n.get(l) || { url: l, labels: [] };
      for (const g of [ht(m), H(a.pathname)]) g && !f.labels.includes(g) && f.labels.length < 8 && f.labels.push(g);
      if (n.set(l, f), n.size >= 60) break;
    }
    if (n.size >= 60) break;
  }
  return [...n.values()];
}
function nn(e, { facts: t = null, brief: n = [] } = {}) {
  const r = t?.home || e?.home || null;
  if (!r) {
    const a = Se(n);
    return a.length ? { home: null, host: "", products: [], collections: [], social: [], supplied: a } : null;
  }
  const o = te(ee(r)), u = [], s = [], i = [], l = (a) => te(ee(a)) === o;
  for (const a of t?.products || []) a?.name && l(a.url) && u.push({ name: a.name, url: a.url, ...a.best ? { best: !0 } : {}, ...a.type ? { type: a.type } : {}, ...a.collection && l(a.collection) ? { collection: a.collection } : {} });
  for (const a of t?.collections || []) a?.label && l(a.url) && !s.some((h) => h.url === a.url) && s.push({ label: a.label, url: a.url });
  for (const a of t?.links || [])
    a?.social && a.url ? i.push({ network: a.network || te(ee(a.url)).split(".")[0], url: a.url }) : a?.label && l(a.url) && !s.some((h) => h.url === a.url) && s.push({ label: a.label, url: a.url });
  for (const a of n) for (const h of en(a)) {
    if (!l(h)) continue;
    const m = new URL(h).pathname;
    /\/products?\//i.test(m) && !u.some((f) => f.url === h) ? u.push({ name: H(m), url: h }) : /\/(?:collections?|shop|category|categories|c)\//i.test(m) && !s.some((f) => f.url === h) && s.push({ label: H(m), url: h });
  }
  return { home: r, host: o, products: u, collections: s, social: i, supplied: Se(n, l) };
}
const z = (e) => {
  try {
    return j(decodeURIComponent(new URL(e).pathname).replace(/[-_/]+/g, " ")).replace(/\b(?:collections?|products?|pages?|shop)\b/g, " ").replace(/\s+/g, " ").trim();
  } catch {
    return "";
  }
}, fe = /* @__PURE__ */ new Set(["shop", "buy", "get", "see", "discover", "explore", "now", "here", "all", "up", "off", "save", "grab", "order", "view", "browse", "find", "start", "claim", "unlock", "more", "today", "it", "them", "this", "these", "that", "out", "check", "go", "try", "back", "my", "me", "yours", "learn", "read", "meet", "only", "every", "everything", "just"]), sn = /* @__PURE__ */ new Set(["clothing", "clothe", "apparel", "collection", "gear", "stuff", "product", "item", "style", "piece", "thing", "range", "line", "sitewide", "store", "site", "look", "pick", "favorite", "favourite", "essential", "wear"]), Ue = { men: "men", man: "men", guy: "men", him: "men", his: "men", boy: "men", women: "women", woman: "women", gal: "women", lady: "women", ladie: "women", her: "women", girl: "women" }, De = /\b(?:sale|deals?|clearance|outlet|black friday|cyber monday|sitewide|storewide|\d{1,3} ?% off|\d{1,3} ?%|percent off|half off|save \d|up to \d)/, We = /\b(?:new arrivals?|new in|just (?:landed|dropped|in)|launch(?:es|ed|ing)?|introducing|now in|new colou?rs?(?:way)?|new drop)\b/, q = /\bbest ?sell/, Fe = /\b(?:sale|deals?|clearance|outlet|black friday|cyber)\b/, he = (e) => e.length > 3 && !/(?:ss|us|is)$/.test(e) ? e.replace(/s$/, "") : e, x = (e) => j(String(e ?? "").replace(/\[[^[\]]{1,160}\]/g, " ")).split(" ").filter(Boolean).map(he), R = (e, t = "") => e.filter((n) => n.length > 1 && !ue.has(n) && !fe.has(n) && !sn.has(n) && !Ue[n] && !/^\d+$/.test(n) && n !== t), U = (e) => new Set(e.map((t) => Ue[t]).filter(Boolean)), Ge = (e) => [...new Set([e.name, String(e.name || "").split(/\s+\|\s+/)[0]].map((t) => String(t || "").trim()).filter((t) => t.length > 2))], P = (e, t) => {
  const n = x(e), r = x(z(t));
  return { sets: [new Set(n), new Set(r)], gender: U([...n, ...r]), best: q.test(j(`${e} ${z(t)}`)), sale: Fe.test(j(`${e} ${z(t)}`)) };
}, _ = Symbol("ambiguous");
function ne(e, t, { gender: n = /* @__PURE__ */ new Set(), brand: r = "", bestAsked: o = !1, exact: u = !1 } = {}) {
  if (!t.length) return null;
  const s = [];
  for (const a of e) {
    const h = P(a.label ?? a.name, a.url);
    let m = 1 / 0;
    for (const f of h.sets) t.every((g) => f.has(g)) && (m = Math.min(m, R([...f], r).filter((g) => !t.includes(g)).length));
    m !== 1 / 0 && (n.size === 1 && h.gender.size && ![...n].some((f) => h.gender.has(f)) || (!o && h.best && (m += 0.5), s.push({ item: a, place: h, extra: m })));
  }
  if (!s.length) return null;
  const i = Math.min(...s.map((a) => a.extra));
  if (u && i > 0) return null;
  let l = s.filter((a) => a.extra === i);
  if (n.size !== 1) {
    const a = l.filter((h) => !h.place.gender.size || h.place.gender.size > 1);
    if (a.length) l = a;
    else if (n.size > 1 || new Set(l.flatMap((h) => [...h.place.gender])).size > 1) return _;
  } else {
    const a = l.filter((h) => [...n].every((m) => h.place.gender.has(m)));
    a.length && (l = a);
  }
  return l.sort((a, h) => String(a.item.label ?? a.item.name).length - String(h.item.label ?? h.item.name).length)[0].item;
}
const Ke = (e) => x(e).filter((t) => !ue.has(t) && !fe.has(t)), rn = (e, t) => {
  const n = ` ${x(e).join(" ")} `, r = x(t);
  return r.length >= 2 ? n.includes(` ${r.join(" ")} `) : r.length === 1 && Ke(e).join(" ") === r[0];
}, Z = (e) => new Set(e.map((t) => t.url)).size > 1 ? _ : e[0] || null, xe = (e, t) => {
  const n = e.products.map((s) => ({ product: s, name: Ge(s).map((i) => x(i).join(" ")).filter((i) => i.includes(" ") || i === x(s.name).join(" ")).sort((i, l) => l.length - i.length).find((i) => rn(t, i)) })).filter((s) => s.name), r = Math.max(0, ...n.map((s) => s.name.length)), o = n.filter((s) => s.name.length === r), u = o.filter((s) => x(s.product.name).join(" ") === s.name);
  return o[0]?.name.split(" ").length === 1 || u.length > 1 ? Z(o.map((s) => s.product)) : o[0]?.product || null;
}, on = (e, t, n) => {
  const r = Ke(t);
  if (r.length !== 1 || !R(r).length) return null;
  const o = String(n || "").split(/\s*\n\s*/).filter(Boolean).slice(0, 6).map((u) => x(u).join(" "));
  return Z(e.products.filter((u) => {
    let s;
    try {
      const i = new URL(u.url).pathname;
      if (!/\/products?\/[^/]+\/?$/i.test(i)) return !1;
      s = x(H(i)).join(" ");
    } catch {
      return !1;
    }
    return Ge(u).some((i) => {
      const l = x(i), a = l.join(" ");
      return l.length >= 2 && l[0] === r[0] && s === a && o.includes(a);
    });
  }));
}, ln = (e, t) => e.collections.find((n) => t(j(`${n.label} ${z(n.url)}`))) || null;
function an(e, t, n) {
  const r = e.supplied || [];
  if (!r.length || Be.test(j(t))) return null;
  const o = j(t), u = o && r.filter((m) => m.labels.some((f) => ` ${j(f)} `.includes(` ${o} `))), s = u?.length ? Z(u) : null;
  if (s && s !== _) return s;
  const i = x(t).filter((m) => !ue.has(m) && !fe.has(m) && !/^(?:open|continue|story|article|post|detail|guide|update|\d+)$/.test(m)), l = i.length && s === _ ? u : r, a = [];
  for (const m of String(n || "").split(/\s*\n\s*/).filter(Boolean).slice(0, 6)) {
    const f = x(m), g = R(f).filter((y) => !/^(?:story|article|post)$/.test(y));
    !g.length || i.some((y) => !f.includes(y)) || i.length && g.every((y) => i.includes(y)) || a.push(...l.filter((y) => y.labels.some((p) => {
      const b = new Set(x(p));
      return g.every((c) => b.has(c));
    })));
  }
  const h = Z(a);
  return i.length && (!h || h === _) ? s : h;
}
function cn(e, { label: t = "", context: n = "", logo: r = !1, intent: o = {}, allowSupplied: u = !0 } = {}) {
  const s = { url: e.home, home: !0 };
  if (r) return s;
  const i = u ? an(e, t, n) : null;
  if (i === _) return s;
  if (i) return { url: i.url, home: i.url === e.home };
  const l = he(j(String(e.host || "").split(".")[0])), a = (b) => {
    const c = e.collections.filter((d) => P(d.label, d.url).best);
    return c.find((d) => b.size && [...b].some((w) => P(d.label, d.url).gender.has(w))) || c.find((d) => !P(d.label, d.url).gender.size) || c.find((d) => P(d.label, d.url).gender.has("men")) || c[0] || null;
  }, h = () => {
    if (o.launch) {
      const c = xe(e, o.launch) || ne(e.products.map((d) => ({ ...d, label: d.name })), R(x(o.launch), l), { brand: l });
      if (c && c !== _) return { url: c.url, home: !1 };
    }
    const b = ln(e, (c) => /\bnew arrivals?\b|\bnew in\b|\bjust in\b/.test(c));
    return b ? { url: b.url, home: !1 } : null;
  }, m = () => {
    const b = e.collections.find((c) => P(c.label, c.url).sale);
    return b ? { url: b.url, home: !1 } : s;
  }, f = (b, { asked: c, also: d = /* @__PURE__ */ new Set() }) => {
    const w = j(b);
    if (!w) return null;
    const k = xe(e, b);
    if (k === _) return s;
    if (k) return { url: k.url, home: !1 };
    const S = x(b), A = /* @__PURE__ */ new Set([...U(S), ...d]);
    if (q.test(w)) {
      const O = a(A);
      return O ? { url: O.url, home: !1 } : s;
    }
    if (c && De.test(w)) return m();
    if (c && We.test(w)) {
      const O = h();
      if (O) return O;
    }
    const E = R(S, l);
    if (!E.length) return null;
    const L = ne(e.collections, E, { gender: A, brand: l });
    if (L === _) return s;
    const M = L ? null : E.length >= 2 ? ne(e.products.map((O) => ({ ...O, label: O.name })), E, { gender: A, brand: l }) : null, C = L || (M === _ ? null : M);
    return C ? { url: C.url, home: !1 } : c ? "unmatched" : null;
  }, g = f(t, { asked: !0 });
  if (g && g !== "unmatched") return g;
  const y = on(e, t, n);
  if (y === _) return s;
  if (y) return { url: y.url, home: !1 };
  if (g === "unmatched") return o.launch && h() || s;
  const p = U(x(t));
  for (const b of String(n || "").split(/\s*\n\s*/).filter(Boolean).slice(0, 6)) {
    const c = f(b, { asked: !1, also: p });
    if (c && c !== "unmatched") return c;
  }
  if (o.launch) {
    const b = h();
    if (b) return b;
  }
  return o.sale ? m() : s;
}
function ve(e, t) {
  let n = "";
  try {
    n = new URL(t).pathname;
  } catch {
    return !0;
  }
  if (!n || n === "/" || Me.test(String(t))) return !0;
  const r = String(e).replace(/\[([^\[\]:]{1,40})(?::[^\[\]]*)?\]/g, " $1 "), o = j(r);
  if (!o) return !0;
  const u = j(z(t)), s = x(z(t)), i = new Set(s);
  if (q.test(o) && q.test(u)) return !0;
  if (De.test(o) && !Fe.test(u) && !/\/products?\//.test(n)) return !1;
  if (/\bnew\b.*\barrival|\bnew in\b|\bjust in\b/.test(u) || /\/products?\//.test(n)) return !0;
  const l = (() => {
    try {
      return he(new URL(t).hostname.replace(/^www\./, "").split(".")[0]);
    } catch {
      return "";
    }
  })(), a = x(r), h = R(a, l);
  if (h.length && !h.some((g) => i.has(g))) return !1;
  const m = U(a), f = U(s);
  return !(m.size && f.size && ![...m].some((g) => f.has(g)) || m.size > 1 && f.size === 1 || h.length && !m.size && f.size && R(s, l).some((g) => !h.includes(g)));
}
const He = /^(?:headline|heading|title|hero_?title|header_?text|h1|h2)(?:_\d)?$|(?:^|_)(?:headline|heading|title)$/i, un = /sub|eyebrow|kicker|pre_?header|label|button|cta|caption|alt/i, fn = /\b(?:quote|testimonial|review)s?\b/i, le = (e) => e.type === "text" || e.type === "rich_text", je = (e) => /button|cta/i.test(`${e.key} ${e.label || ""}`), hn = (e) => (e?.fields || []).filter((t) => le(t) && He.test(t.key) && !un.test(t.key));
function dn(e, t) {
  const n = /* @__PURE__ */ new Set();
  if (!e || e.missingVersion) return n;
  const r = `${e.name || ""} ${e.category || ""} ${e.description || ""}`, o = String(e.template || "");
  if (X(e, ze(e, {}, t), t).chrome) return /* @__PURE__ */ new Set(["chrome"]);
  const u = e.fields || [], s = u.filter((f) => le(f) && !je(f)), i = u.filter((f) => le(f) && je(f)), l = u.filter((f) => f.type === "list"), a = u.filter((f) => f.type === "link"), h = Zt(e, t), m = Number(t?.layout?.width) > 0 ? Number(t.layout.width) : 600;
  return (/\sborder(?:-[a-z]+)?="[^"]*\b(?:dashed|dotted)\b/i.test(o) || /border(?:-[a-z]+)?\s*:[^;"]*\b(?:dashed|dotted)\b/i.test(o) || dt.test(r)) && n.add("code"), fn.test(r) && n.add("quote"), !s.length && !l.length && i.length && !h.length && n.add("button"), h.length && !s.length && !i.length && !l.length && (n.add("picture"), h.length === 1 && (h[0].width ?? m) >= m * 0.9 && n.add("hero")), hn(e).length === 1 && !l.length && !n.has("code") && n.add("heading"), h.length && s.length && a.length && !n.has("code") && n.add("product"), s.some((f) => !He.test(f.key)) && !h.length && !i.length && !l.length && !n.has("code") && n.add("text"), a.length && n.add("linkable"), n;
}
const pn = /lorem ipsum|add your cta|your headline here|placeholder/i, _e = /^(https?:\/\/(www\.)?example\.(com|org)(\/|$)|#$|https?:\/\/$)/i, Ae = (e) => /^(\{\{|\{%|\*\||%%|\[\[)/.test(String(e || "").trim()), gn = (e) => {
  const t = e.lastIndexOf(">") + 1;
  return e.slice(0, t).replace(/<[^>]+>/g, " ") + e.slice(t);
};
function ae(e, t = 0, n = { nodes: 2e3 }, r = []) {
  if (!e || typeof e != "object" || t > 8 || --n.nodes < 0) return 0;
  if (Array.isArray(e)) return e.reduce((o, u) => o + ae(u, t + 1, n, r), 0);
  if (Le(e.src)) {
    const o = st(e.src);
    return o && r.push(o), 1;
  }
  return Object.values(e).reduce((o, u) => o + ae(u, t + 1, n, r), 0);
}
const mn = /^(?:label|text|title|name|link_text|button_label)$/i, bn = (e) => !!e && Object.entries(e).some(([t, n]) => mn.test(t) && typeof n == "string" && n.replace(/<[^>]+>/g, "").trim());
function wn(e, t, n, r = "") {
  return I(e, t, n, r);
}
function I(e, t, n, r = "") {
  const o = r ? null : Re(e, t);
  for (const u of e.fields || []) {
    if (o?.has(u.key)) continue;
    const s = t?.[u.key], i = r ? `${r}.${u.key}` : u.key;
    u.type === "list" && Array.isArray(s) ? s.forEach((l, a) => I({ fields: u.item_fields || [] }, l, n, `${i}[${a}]`)) : n(u, s, i, t);
  }
}
const se = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function qe(e, t) {
  const n = String(t).toLowerCase(), r = /^(\d{1,2})\/(\d{1,2})/.exec(e);
  if (r) return new RegExp(`(?<![\\d/])0?${Number(r[1])}\\/0?${Number(r[2])}(?![\\d])`).test(n) || qe(`${se[Number(r[1]) - 1] || "x"} ${r[2]}`, t);
  const o = se.findIndex((s) => e.toLowerCase().startsWith(s)), u = /\d{1,2}/.exec(e)?.[0];
  return o < 0 || !u ? !1 : new RegExp(`\\b${se[o]}[a-z]*\\.?\\s+0?${Number(u)}(?:st|nd|rd|th)?\\b`).test(n) || new RegExp(`(?<![\\d/])0?${o + 1}\\/0?${Number(u)}(?![\\d])`).test(n);
}
function yn({ document: e, blocks: t = [], errors: n = [], warnings: r = [], exportHtml: o = null, knownProducts: u = 0, siteFacts: s = null }) {
  const i = [], l = (c, d, w, k = null, S = null) => i.push({ level: c, check: d, message: w, block: k, field: S });
  for (const [c, d] of [["subject", "Subject line"], ["preheader", "Preview text"]]) {
    const w = oe(e?.[c]);
    w.length && l("warning", "starter", `${d}: fill in ${ie(w.map((k) => k.label))}`, null, c);
  }
  for (const c of n) l("error", "required", c.message, c.block, c.field);
  for (const c of r) c.message !== "Unknown field ignored" && l("warning", "content", c.message, c.block, c.field);
  const a = (c, d, w) => c === 1 ? d : w, h = (c) => [...new Set(c)].join(", ");
  for (const c of t) {
    const d = c.component.name, w = [], k = [], S = [], A = [];
    I(c.component, c.values, ($, v, T, D) => {
      if (($.type === "text" || $.type === "rich_text") && typeof v == "string" && pn.test(gn(v)) && w.push([$.label, T]), ($.type === "text" || $.type === "rich_text") && typeof v == "string") for (const B of oe(v)) A.push([B.label, T]);
      $.type === "link" && typeof v == "string" && v && !Ae(v) && _e.test(v.trim()) && k.push([$.label, T]);
      const de = `${$.key} ${$.label}`;
      if ($.type === "link" && $.required !== !0 && !String(v || "").trim() && (/button|cta/i.test(de) && (!D?.kind || D.kind === "button") || T.includes("[") && !D?.kind && bn(D) && !/unsub|prefer|social|facebook|instagram|twitter|tiktok|youtube|linkedin|pinterest/i.test(de)) && S.push([$.label, T]), ($.type === "rich_text" || ot(v)) && typeof v == "string")
        for (const B of v.matchAll(/href="([^"]*)"/g)) !Ae(B[1]) && (_e.test(B[1]) || !B[1].trim()) && k.push([`a link in ${$.label}`, T]);
    }), w.length && l("warning", "starter", `${d}: starter text in ${h(w.map(($) => $[0]))}${w.length > 1 ? ` (${w.length} parts)` : ""}`, c.id, w[0][1]), A.length && l("warning", "starter", `${d}: fill in ${ie(A.map(($) => $[0]))}`, c.id, A[0][1]);
    const E = Re(c.component, c.values), L = [], M = (c.component.fields || []).filter(($) => !E.has($.key)).map(($) => [$.key, ae($.type === "image" ? { src: c.values?.[$.key]?.src } : c.values?.[$.key], 0, void 0, L)]).filter(([, $]) => $), C = M.reduce(($, [, v]) => $ + v, 0), O = L.length && L.length <= 2 ? ` (${L.join("; ")})` : "";
    C && l("warning", "placeholder_image", `${d}: replace the ${C === 1 ? "placeholder image" : `${C} placeholder images`}${O}`, c.id, M[0][0]), k.length && l("warning", "link", `${d}: ${k.length} ${a(k.length, "link goes", "links go")} to a placeholder address`, c.id, k[0][1]);
    const Y = [...new Set(S.map(($) => $[0]))];
    S.length && l("warning", "link", `${d}: ${Y.join(", ")} ${a(Y.length, "is", "are")} empty${S.length > Y.length ? ` (${S.length} parts)` : ""}`, c.id, S[0][1]);
    for (const $ of tt(c.component, c.values))
      $.kind === "button" && l("warning", "link", `${d}: ${$.optional ? "Button is switched on but has no text" : "Button has no text"}`, c.id, $.key);
  }
  const m = (c) => {
    const d = [];
    return I(c.component, c.values, (w, k, S) => {
      (w.type === "text" || w.type === "rich_text") && typeof k == "string" && d.push([S, k.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ")]);
    }), d;
  }, f = (c) => {
    try {
      return X(c.component, c.values || {}, {}).run;
    } catch {
      return !1;
    }
  }, g = t.filter(f);
  if (g.length) {
    const c = [e?.subject, e?.preheader, ...t.filter((d) => !g.includes(d)).flatMap((d) => m(d).map(([, w]) => w))].join(` 
 `);
    for (const d of g) {
      const w = [];
      let k = null;
      for (const [S, A] of m(d)) for (const E of Jt(A)) qe(E, c) || (w.push(E), k ??= S);
      w.length && l("warning", "dates", `${d.component.name}: footer mentions dates that don't match this email (${[...new Set(w)].slice(0, 3).join(", ")})`, d.id, k);
    }
  }
  let y = 0;
  for (const c of t) {
    const d = c.values?.responsive_style;
    (d?.phone || d?.showOn) && y++, y += Object.values(d?.fields || {}).filter((k) => k.phone || k.showOn).length;
    const w = c.values?.layout_style;
    w && (w.phone || w.showOn) && y++;
    for (const k of Object.values(c.values || {})) Array.isArray(k) && (y += k.filter((S) => S?.text_style && (S.text_style.phone || S.text_style.showOn)).length);
  }
  y && l("info", "phone", `${y} phone-only ${a(y, "change uses", "changes use")} mobile CSS in the email's head. Some ESP editors remove head CSS (Customer.io's Design Studio does), so check a test send on a phone.`);
  const p = (c) => t.find((d) => Object.values(d.values || {}).filter(Array.isArray).flat().some((w) => w?.kind === c)), b = (c, d, w) => {
    const k = p(c);
    (k || d.test(o || "")) && i.push({ level: "warning", check: "interactive", message: w, block: k?.id ?? null, field: null, mode: "warn" });
  };
  if (b("carousel", /class="[^"]*\bmj-carousel\b/, "Gmail and Outlook show this carousel’s first image, with no arrows."), b("accordion", /class="[^"]*\bmj-accordion\b/, "Gmail and Outlook show every row of this accordion open."), i.push(...kn({ document: e, blocks: t, knownProducts: u, siteFacts: s })), o != null) {
    const c = nt(o), d = Pe(c);
    l(d === "over" ? "error" : d === "near" ? "warning" : "info", "size", At(c));
  }
  return i;
}
function re(e, t) {
  const n = [];
  return I(e, t, (r, o, u, s) => {
    if (r.type === "link" && typeof o == "string" && /^https?:\/\//.test(o.trim())) {
      const i = r.key.replace(/_?(?:url|link|href)$/i, ""), l = (e.fields || []).find((h) => (h.type === "text" || h.type === "rich_text") && h.key !== r.key && i && h.key.startsWith(i) && /label|text|title|button|cta/i.test(h.key)), a = s && typeof s.label == "string" && u.includes("[") ? s.label : l && typeof s?.[l.key] == "string" ? s[l.key] : "";
      a && !/image|img|picture|photo|logo/i.test(r.key) && n.push([a.replace(/<[^>]+>/g, " ").trim(), o.trim(), u]);
    }
    if (r.type === "rich_text" && typeof o == "string") for (const i of o.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]+)"[^>]*>([\s\S]{0,200}?)<\/a>/gi)) n.push([i[2].replace(/<[^>]+>/g, " ").trim(), i[1], u]);
  }), n;
}
function kn({ document: e, blocks: t = [], knownProducts: n = 0, siteFacts: r = null }) {
  const o = [];
  let u = null;
  try {
    u = r ? nn(null, { facts: r }) : null;
  } catch {
    u = null;
  }
  const s = (p) => String(p || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(), i = t.find((p) => typeof e?.headings?.[p.id] == "string"), l = [e?.subject, e?.preheader, i ? s(i.values?.[e.headings[i.id]]) : ""].filter(Boolean).join(" · "), a = We.test(l.toLowerCase().replace(/[’']/g, "")) ? { launch: l } : {}, h = (p, b) => {
    if (!u) return null;
    let c = "";
    try {
      c = new URL(b).pathname;
    } catch {
      return null;
    }
    if (c && c !== "/") return null;
    try {
      if (new URL(b).hostname.replace(/^www\./, "") !== String(u.host || "").replace(/^www\./, "")) return null;
    } catch {
      return null;
    }
    const d = cn(u, { label: p, intent: a });
    return d.home ? null : d.url;
  }, m = (p, b, c = null, d = null) => o.push({ level: "warning", check: p, message: b, block: c, field: d }), f = (p) => {
    try {
      return X(p.component, p.values || {}, {});
    } catch {
      return {};
    }
  }, g = (p) => /^\s*\[[A-Z][^\]]{0,160}\]\s*$/.test(String(p || "").replace(/<[^>]+>/g, ""));
  if (e && Object.hasOwn(e, "headings") && e.headings && typeof e.headings == "object") {
    const p = t.find((d) => {
      const w = e.headings[d.id], k = typeof w == "string" ? d.values?.[w] : null;
      return typeof k == "string" && k.trim() && !g(k);
    }), b = t.filter((d) => !f(d).header && !f(d).logoAndLinks && !f(d).run);
    p ? b.indexOf(p) > 1 && m("headings", `${p.component.name}: the H1 isn’t at the top of the email`, p.id, e.headings[p.id]) : m("headings", "No H1: the email’s main headline isn’t a heading. Put it in a section with a headline at the top.");
    const c = rt().size;
    for (const d of t) {
      const w = Math.max(0, ...[...String(d.component.template || "").matchAll(/<mj-text\b[^>]*\sfont-size="([\d.]+)px"/g)].map((k) => Number(k[1])));
      w > c && m("headings", `${d.component.name}: text at ${w}px is bigger than the H1 (${c}px)`, d.id);
    }
  }
  for (const p of t)
    if (!(f(p).run || f(p).header))
      for (const [b, c, d] of re(p.component, p.values)) {
        if (!ve(b, c)) {
          let k = c;
          try {
            k = new URL(c).pathname;
          } catch {
          }
          m("link_match", `${p.component.name}: “${b.slice(0, 60)}” goes to ${k}, which its words don’t name`, p.id, d);
          continue;
        }
        const w = h(b, c);
        if (w) {
          let k = w;
          try {
            k = new URL(w).pathname;
          } catch {
          }
          m("link_match", `${p.component.name}: “${b.slice(0, 60)}” goes to the home page; ${k} fits its words`, p.id, d);
        }
      }
  const y = (p) => {
    try {
      return dn(p.component, {}).has("button") && re(p.component, p.values)[0] || null;
    } catch {
      return null;
    }
  };
  for (let p = 1; p < t.length; p++) {
    const [b, c] = [y(t[p - 1]), y(t[p])];
    b && c && (b[1] === c[1] || b[0].toLowerCase() === c[0].toLowerCase()) && m("repeat_button", `Two buttons in a row go to the same place: “${b[0].slice(0, 40)}” and “${c[0].slice(0, 40)}”. Keep one.`, t[p].id);
  }
  for (const p of t.filter((b) => f(b).run)) for (const [b, c, d] of re(p.component, p.values))
    if (!ve(b, c)) {
      let w = c;
      try {
        w = new URL(c).pathname;
      } catch {
      }
      m("link_match", `${p.component.name}: “${b.slice(0, 60)}” goes to ${w}, which its words don’t name`, p.id, d);
    }
  if (n > 0) {
    const p = [];
    for (const b of t) I(b.component, b.values, (c, d) => {
      if ((c.type === "text" || c.type === "rich_text") && typeof d == "string") for (const w of oe(d)) /^Best seller \d/i.test(w.label) && !/description|price/i.test(w.label) && p.push(w.label.replace(/:.*$/, ""));
    });
    p.length && m("best_sellers", `${ie([...new Set(p)])} ${new Set(p).size === 1 ? "is" : "are"} still empty: the brand guide lists ${n} products to choose from`);
  }
  return o;
}
const $n = (e) => e && typeof e == "object" && !Array.isArray(e), Ze = Object.freeze({ link: "warn", merge_tag: "warn", size: "warn", starter: "warn", unsubscribe: "warn", outdated: "warn", tracking: "warn", contrast: "warn", words: "warn", dates: "warn", headings: "warn", link_match: "warn", best_sellers: "warn", repeat_button: "warn" }), Sn = () => ({ preheader: "warn", subjectLength: "warn", maxSubjectLength: 70, phrase: "off", requiredPhrase: "", checks: { ...Ze } }), xn = (e) => ({ ...Ze, ...$n(e?.rules?.checks) ? e.rules.checks : {} });
function vn(e, t) {
  const n = e.rules, r = String(t?.subject || "").trim(), o = String(t?.preheader || "").trim(), u = Array.from(r).length, s = (l) => l.normalize("NFKC").toLocaleLowerCase("en-US").replace(/\s+/g, " ").trim(), i = s(n.requiredPhrase);
  return [
    ["preheader", !!o, "Preview text is set", o ? "Preview text is present." : "Add preview text.", "preheader"],
    ["subjectLength", u <= n.maxSubjectLength, `Subject is at most ${n.maxSubjectLength} characters`, `${u} of ${n.maxSubjectLength} characters.`, "subject"],
    ["phrase", s(r).includes(i) || s(o).includes(i), "Required phrase appears in subject or preview text", `Required phrase: “${n.requiredPhrase}”. Literal, case-insensitive match.`, "subject"]
  ].filter(([l]) => n[l] !== "off").map(([l, a, h, m, f]) => ({
    key: l,
    title: h,
    message: m,
    field: f,
    block: null,
    check: "team",
    mode: n[l],
    passed: a,
    level: a ? "info" : n[l] === "block" ? "error" : "warning"
  }));
}
const jn = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), _n = (e) => new RegExp(`(?<![\\p{L}\\p{N}'’])${jn(e).replace(/\s+/g, "\\s+")}(?![\\p{L}\\p{N}'’])`, "iu"), An = (e) => String(e || "").replace(/\{\{@@?[^@{}]+@@?\}\}/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, "&").replace(/&#39;|&apos;/gi, "'").replace(/&quot;/gi, '"');
function On(e, t = [], n = []) {
  if (!n.length) return [];
  const r = n.map((s) => ({ ...s, test: _n(s.avoid) })), o = [], u = (s, i, l, a) => {
    const h = r.filter((f) => f.test.test(An(s)));
    if (!h.length) return;
    const m = h.map((f) => f.say ? `“${f.avoid}” (say “${f.say}”)` : `“${f.avoid}”`).join(", ");
    o.push({ level: "warning", check: "words", message: `${i}: ${m}`, block: l, field: a, words: h.map(({ avoid: f, say: g }) => ({ avoid: f, say: g })) });
  };
  u(e?.subject, "Subject", null, "subject"), u(e?.preheader, "Preview text", null, "preheader");
  for (const s of t)
    wn(s.component, s.values, (i, l, a) => {
      (i.type === "text" || i.type === "rich_text") && typeof l == "string" && u(l, `${s.component.name}, ${i.label || i.key}`, s.id, a);
    });
  return o;
}
const En = /\{\{@@(unsubscribe|preferences)@@\}\}/, Oe = /unsub|opt[\s_-]?out|preferences|manage[\s_-]?subscription/i;
function Ln(e) {
  const t = ft(String(e || ""), { decodeEntities: !0 }), n = (o) => {
    const u = [], s = [o];
    for (; s.length; ) {
      const i = s.pop();
      if (i.type === "text") u.push(i.data);
      else for (let l = (i.children?.length || 0) - 1; l >= 0; l--) s.push(i.children[l]);
    }
    return u.join(" ");
  }, r = [...t.children];
  for (; r.length; ) {
    const o = r.pop();
    if (o.type === "tag" && o.name === "a") {
      const u = String(o.attribs?.href || "").trim();
      if (/^(https?:\/\/[^\s]+|\{\{[^\r\n]+\}\}|\{%[^\r\n]+%\}|%%[^\r\n]+%%|\*\|[^\r\n]+\|\*)$/.test(u) && (En.test(u) || Oe.test(u) || Oe.test(n(o)))) return !0;
    }
    if (o.children) for (const u of o.children) r.push(u);
  }
  return !1;
}
function Rn(e, t = []) {
  const n = new Map(t.map((r) => [r.key, r]));
  return (e?.blocks || []).flatMap((r) => {
    const o = n.get(r.component);
    return o && Number.isInteger(r.version) && Number(o.version) > r.version ? [{ block: r, component: o }] : [];
  });
}
function Cn(e, t) {
  return t === "off" ? null : e.level === "info" ? { ...e, mode: t } : t === "warn" ? { ...e, level: "warning", mode: t } : e.check === "size" ? { ...e, mode: t } : { ...e, level: "error", mode: t };
}
function Tn(e, t, { validation: n, html: r = "", sizeHtml: o = r, basis: u = "export", extraText: s = "" }) {
  const i = xn(e.teamPolicy), l = yn({ document: t, blocks: n.blocks, errors: n.errors, warnings: n.warnings, exportHtml: o, knownProducts: Number(e.knownProducts) || 0, siteFacts: e.siteFacts || null });
  for (const g of kt(`${r}
${t.subject || ""}
${t.preheader || ""}
${s}`, e.tags))
    l.push({ level: "warning", check: "merge_tag", message: `Merge tag "${g}" isn't set up for this workspace, so it will show as plain text`, block: null, field: null });
  r && !Ln(r) && l.push({ level: "warning", check: "unsubscribe", message: "No unsubscribe link. Add one to the footer, or use the Unsubscribe special link.", block: null, field: null });
  for (const { block: g, component: y } of Rn(t, e.components || e.engine?.components))
    l.push({ level: "warning", check: "outdated", message: `${y.name}: version ${g.version} in this email, version ${y.version} available`, block: g.id, field: null });
  l.push(...On(t, n.blocks, e.voiceWords || []));
  const a = $t(e.utmDefaults, t.utm);
  l.push(Object.keys(a).length ? { level: "info", check: "tracking", message: `Links get tracking: ${Object.entries(a).map(([g, y]) => `${g}=${y}`).join(", ")}`, block: null, field: null } : { level: "warning", check: "tracking", message: "Links have no UTM tracking. Add it under Tracking.", block: null, field: null });
  const h = [];
  for (const g of l) {
    const p = Object.hasOwn(i, g.check) ? Cn(g, i[g.check]) : g;
    p && (u === "preview" && p.check === "size" && (p.level = p.level === "error" ? "warning" : p.level, p.message = `Preview estimate: ${p.message}`, p.basis = "preview"), h.push(p));
  }
  const m = vn(e.teamPolicy, t), f = [
    ...h.filter((g) => g.level === "error" && g.mode === "block"),
    ...m.filter((g) => !g.passed && g.mode === "block").map((g) => ({ ...g, message: `${g.title}: ${g.message}` }))
  ];
  return { checks: h, teamChecks: { version: e.teamPolicy.version, modes: i, results: m }, blocking: f };
}
function Xe(e, t = []) {
  if (!e || typeof e != "object") return t;
  typeof e.src == "string" && (e.preview_src || e.previewSrc) && t.push(e.src);
  for (const n of Object.values(e)) Xe(n, t);
  return t;
}
function Pn(e, t, n, r) {
  const o = new RegExp(`${W.start}[${W.digits.join("")}]+${W.sep}|${W.end}|#eds-img-\\d+`, "g"), u = it(String(r || "")).replace(o, ""), s = n.blocks.flatMap((a) => Xe(a.values)).join(`
`), { checks: i, teamChecks: l } = Tn(e, t, { validation: n, html: u, basis: "preview", extraText: s });
  return { checks: i, teamChecks: l };
}
const Ye = "data-eds-frame-scheme", Nn = `<style ${Ye}="light">:root{color-scheme:light only !important;}</style>`, zn = /\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)/gi, In = /^(\s*)\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)(\s*)$/i, Mn = /\/\*[\s\S]*?(?:\*\/|$)|"(?:[^"\\\n]|\\[\s\S])*"?|'(?:[^'\\\n]|\\[\s\S])*'?|@media\b[^{};]*/gi;
function Bn(e, t) {
  const n = (o) => o.toLowerCase() === t, r = In.exec(e);
  return r ? `${r[1]}${n(r[2]) ? "all" : "not all"}${r[3]}` : e.replace(zn, (o, u) => n(u) ? "(min-width:0px)" : "(max-width:0px)");
}
function Un(e, t = "light") {
  const n = String(e ?? "");
  if (!/prefers-color-scheme/i.test(n)) return n;
  const r = t === "dark" ? "dark" : "light";
  return n.replace(Mn, (o) => /^@media/i.test(o) && /prefers-color-scheme/i.test(o) ? o.slice(0, 6) + Bn(o.slice(6), r) : o);
}
const Ve = ["style", "script", "textarea", "title", "xmp"], F = new RegExp(`<!--|<(${Ve.join("|")})\\b|</head\\b|<head\\b|<body\\b`, "gi"), Ee = Object.fromEntries(Ve.map((e) => [e, new RegExp(`</${e}\\b`, "gi")])), Dn = /^(?:\s|<!--[\s\S]*?-->)*(?:<!doctype\b[^>]*>)?(?:\s|<!--[\s\S]*?-->)*(?:<html\b[^>]*>)?/i;
function Wn(e) {
  const t = [];
  let n = -1, r = -1, o = -1, u;
  for (F.lastIndex = 0; u = F.exec(e); ) {
    const i = u.index, l = u[0].toLowerCase();
    if (l === "<!--") {
      const a = e.startsWith(">", i + 4) ? i + 5 : e.startsWith("->", i + 4) ? i + 6 : e.indexOf("-->", i + 4) + 3;
      if (a < i + 5) break;
      F.lastIndex = a;
    } else if (u[1]) {
      const a = u[1].toLowerCase(), h = e.indexOf(">", i);
      if (h < 0) break;
      Ee[a].lastIndex = h + 1;
      const m = Ee[a].exec(e);
      if (!m) break;
      a === "style" && t.push({ start: h + 1, end: m.index }), F.lastIndex = m.index + m[0].length;
    } else l === "</head" ? r < 0 && (r = i) : l === "<head" ? n < 0 && (n = e.indexOf(">", i) + 1) : o < 0 && (o = i);
  }
  const s = r >= 0 ? r : n > 0 ? n : o >= 0 ? o : Dn.exec(e)[0].length;
  return { styles: t, pin: s };
}
function Fn(e, t = "light") {
  if (typeof e != "string" || !e) return e;
  const n = t === "dark" ? "dark" : "light", { styles: r, pin: o } = Wn(e), u = [];
  for (const { start: l, end: a } of r) {
    const h = e.slice(l, a), m = Un(h, n);
    m !== h && u.push({ start: l, end: a, text: m });
  }
  if (n === "light" && !e.includes(Ye) && u.push({ start: o, end: o, text: Nn }), !u.length) return e;
  u.sort((l, a) => l.start - a.start);
  let s = "", i = 0;
  for (const l of u)
    s += e.slice(i, l.start) + l.text, i = l.end;
  return s + e.slice(i);
}
const Gn = (e) => Fn(e, "dark");
async function Yn({ ds: e, pinned: t, document: n, appearance: r = "light", forceLight: o, checkContext: u = null }) {
  n = jt(n);
  const s = lt({ forceLight: o }, e, n), i = pt(e, t);
  let l;
  const a = await at(i, { ...n, forceLight: s }, { mjml2html: ct, mode: "preview", annotate: !0, placeholders: !0, onValidated: (f) => {
    l = f;
  } }), h = u && { teamPolicy: { version: 0, rules: Sn() }, ...u }, m = h && l ? Pn({ ...h, engine: i }, n, l, a.html) : {};
  return { ok: a.ok, html: r === "dark" ? Gn(a.html || "") : a.html, fieldMap: a.fieldMap, errors: a.errors, warnings: a.warnings, mjmlErrors: a.mjmlErrors, forceLight: s, ...m };
}
export {
  vt as D,
  jt as c,
  Yn as r
};
