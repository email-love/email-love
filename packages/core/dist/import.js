import { l as at, g as ct, j as lt, k as le, m as ve, n as ut, o as ft, q as dt, v as mt, x as pt, y as be, z as Ue, L as ht, A as gt, B as bt, s as wt, u as yt, C as Xe, D as Ce, E as kt, F as xt, G as $t, H as St } from "./chunks/render-CVZ6HuWX.js";
import { p as we, P as _t } from "./chunks/edsContent-B48V_YkK.js";
import { g as Oe } from "./chunks/edsComponentEditing-DydNMWqO.js";
import { p as Et } from "./chunks/words-D3WQPwjb.js";
import { c as jt } from "./chunks/index-DvzNaUh1.js";
const ae = (e) => {
  const t = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(String(e ?? ""));
  return t ? Number(t[1]) : null;
}, ne = (e, t) => new RegExp(`\\s${t}="([^"]*)"`).exec(e)?.[1], Tt = (e, t) => {
  const n = String(e ?? "").trim();
  return /%$/.test(n) ? parseFloat(n) / 100 * t : /^\d+(\.\d+)?$/.test(n) && Number(n) < 5 ? Number(n) * t : ae(n);
}, vt = (e) => e.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().length;
function Lt(e) {
  return String(e ?? "").replace(/<mj-button\b([^>]*)>([\s\S]*?)<\/mj-button>/g, (t, n, o) => {
    const r = ne(n, "inner-padding");
    if (r == null) return t;
    const u = r.trim().split(/\s+/).map(ae);
    if (!u.length || u.length > 4 || u.some((T) => T == null)) return t;
    const [f, h = f, l = f, a = h] = u, i = ae(ne(n, "font-size")) || 16, w = Tt(ne(n, "line-height"), i) || null, k = ae(ne(n, "height")), d = ae(ne(n, "width")), c = ne(n, "href") || null, g = Math.min(f, l), x = Math.min(a, h), y = !c && f + l > 0;
    if ((k >= 44 || g * 2 + (w || i * 1.2) >= 44 || y) && (d > 0 || x >= (y ? 6 : at(g)))) return t;
    const b = ct({ y: g, x, size: i, lineHeight: w, href: c, chars: vt(o), ...k ? { height: k } : {}, ...d ? { width: d } : {} }), m = `${k >= 44 ? f : Math.max(f, b.y)}px ${d > 0 ? h : Math.max(h, b.x)}px ${k >= 44 ? l : Math.max(l, b.y)}px ${d > 0 ? a : Math.max(a, b.x)}px`;
    return `<mj-button${n.replace(/\sinner-padding="[^"]*"/, () => ` inner-padding="${m}"`)}>${o}</mj-button>`;
  });
}
function Nt(e) {
  const { y: t, x: n } = lt({ y: e.padding_y, x: e.padding_x, size: e.font_size });
  return { ...e, padding_y: t, padding_x: n };
}
const Ke = "https://unsubscribe.com", Ct = 1e3, Ot = 2e4, Ge = /\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}|\*\|[\s\S]*?\|\*|%%[\s\S]*?%%|<%[\s\S]*?%>|\[\[[\s\S]*?\]\]/g, Rt = new RegExp(Ge.source), Le = /\bunsubscribe\b/i, At = /^opt[\s-]?out[.!]?$/i, Ve = /preference/i, It = /^(?:please\s+)?(?:click\s+)?(?:here|this link)[.!]?$/i, Mt = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, Re = /(^|\s)href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i, Ee = (e) => String(e).replace(/<[^>]*>/g, " ").replace(Ge, " ").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim(), zt = (e) => [...String(e).matchAll(Mt)].map((t) => t[1] ?? t[2]).join(" "), Ye = (e) => !Ve.test(e) && (Le.test(e) || At.test(e));
function Ft(e, t = "") {
  const n = Ee(e) || zt(e);
  if (Ye(n)) return !0;
  if (!It.test(n)) return !1;
  const o = Ee(t).split(/[.!?]\s/).pop();
  return Le.test(o) && !Ve.test(o);
}
function Ze(e) {
  const t = String(e ?? "").trim();
  return le(t) || Rt.test(t) ? null : Ke;
}
function Bt(e) {
  const t = /<a(?=[\s>])/gi, n = /<\/a(?=[\s>])/gi;
  let o = "", r = 0, u = !1, f;
  for (; f = t.exec(e); ) {
    const h = e.indexOf(">", f.index);
    if (h < 0) break;
    n.lastIndex = h;
    const l = n.exec(e);
    if (!l) break;
    if (t.lastIndex = l.index, l.index - h > Ct || !Ft(e.slice(h + 1, l.index), e.slice(Math.max(0, f.index - 200), f.index))) continue;
    u = !0;
    const a = e.slice(f.index + 2, h), i = Re.exec(a), w = Ze(i ? i[2] ?? i[3] ?? i[4] : "");
    if (w === null) continue;
    const k = `href="${w}"`;
    o += e.slice(r, f.index) + "<a" + (i ? a.replace(Re, `$1${k}`) : ` ${k}${a}`) + ">", r = h + 1;
  }
  return { html: r ? o + e.slice(r) : e, found: u };
}
function Ht(e, t) {
  const n = (o, r) => e.lastIndexOf(o, t) > e.lastIndexOf(r, t);
  return n("<a", "</a") || n("<", ">") || n("{{", "}}") || n("{%", "%}") || n("*|", "|*") || n("[[", "]]") ? !0 : e.lastIndexOf("%%", t) >= 0 && e.indexOf("%%", t) >= 0;
}
function Wt(e) {
  if (typeof e != "string" || !Le.test(e) && !/<a(?=[\s>])/i.test(e)) return e;
  const t = Bt(e);
  if (t.found || t.html.length > Ot) return t.html;
  for (const n of t.html.matchAll(/\bunsubscribe\b/gi)) {
    if (Ht(t.html, n.index)) continue;
    const o = n.index + n[0].length;
    return `${t.html.slice(0, n.index)}<a href="${Ke}" style="color:inherit;text-decoration:underline;">${n[0]}</a>${t.html.slice(o)}`;
  }
  return t.html;
}
function Pt(e, t) {
  return Ye(Ee(e)) ? Ze(t) ?? t : t;
}
const Dt = ve(), Je = ve(Dt.resolve("mjml")), Ae = Je("mjml-core"), qt = ve(Je.resolve("mjml-core")), Ie = qt("mjml-parser-xml"), Ut = Ie.default || Ie, Xt = Ae.components || Ae.default?.components || {}, Kt = /* @__PURE__ */ new Set([
  "mj-text",
  "mj-button",
  "mj-raw",
  "mj-table",
  "mj-navbar-link",
  "mj-social-element",
  "mj-accordion-title",
  "mj-accordion-text",
  "mj-style",
  "mj-title",
  "mj-preview"
]), Gt = ["color", "background-color", "border-color", "container-background-color", "inner-background-color"], Vt = /* @__PURE__ */ new Set(["css-class", "mj-class"]), Me = "eds-fields";
function je(e) {
  return {
    tagName: e.tagName,
    attributes: { ...e.attributes || {} },
    ...e.content !== void 0 ? { content: e.content } : {},
    children: (e.children || []).map(je)
  };
}
function Yt(e) {
  const t = String(e || "").trim();
  pt(t);
  const n = /^<mjml[\s>]/.test(t) ? t : `<mjml><mj-body>${t}</mj-body></mjml>`, o = Ut(n, { keepComments: !1, filePath: ".", ignoreIncludes: !0, components: Xt }), r = (o.children || []).find((h) => h.tagName === "mj-body"), u = (o.children || []).find((h) => h.tagName === "mj-head");
  return { modules: (r?.children || []).filter((h) => h.tagName === "mj-wrapper" || h.tagName === "mj-section").map(je), bodyWidth: parseInt(r?.attributes?.width, 10) || null, head: u ? je(u) : null };
}
const Zt = (e) => String(e).replace(/"/g, "&quot;");
function fe(e, t = "") {
  const n = Object.entries(e.attributes || {}).filter(([r]) => !Vt.has(r)).map(([r, u]) => ` ${r}="${Zt(u)}"`).join("");
  if (Kt.has(e.tagName))
    return `${t}<${e.tagName}${n}>${e.content ?? ""}</${e.tagName}>`;
  if (!e.children?.length) return `${t}<${e.tagName}${n} />`;
  const o = e.children.map((r) => fe(r, t + "  ")).join(`
`);
  return `${t}<${e.tagName}${n}>
${o}
${t}</${e.tagName}>`;
}
function Q(e, t, n = null) {
  t(e, n), (e.children || []).forEach((o) => Q(o, t, e));
}
const Jt = {
  "mj-wrapper": { padding: "20px 0" },
  "mj-section": { padding: "20px 0" },
  "mj-text": { padding: "10px 25px", "font-size": "13px", "line-height": "1", color: "#000000", "font-family": "Ubuntu, Helvetica, Arial, sans-serif" },
  "mj-button": {
    padding: "10px 25px",
    "inner-padding": "10px 25px",
    "font-size": "13px",
    "font-weight": "normal",
    "line-height": "120%",
    "background-color": "#414141",
    color: "#ffffff",
    "border-radius": "3px",
    "font-family": "Ubuntu, Helvetica, Arial, sans-serif",
    "text-transform": "none"
  },
  "mj-image": { padding: "10px 25px" },
  "mj-divider": { padding: "10px 25px" },
  "mj-social": { padding: "10px 25px" }
}, Qt = ["padding-top", "padding-right", "padding-bottom", "padding-left"];
function en(e) {
  Q(e, (t) => {
    const n = Jt[t.tagName];
    if (n)
      for (const [o, r] of Object.entries(n))
        t.attributes[o] === void 0 && (o === "padding" && Qt.every((u) => t.attributes[u] !== void 0) || (t.attributes[o] = r));
  });
}
function se(e) {
  if (typeof e != "string") return null;
  let t = e.trim().toLowerCase();
  return /^#[0-9a-f]{3}$/.test(t) && (t = "#" + t.slice(1).split("").map((n) => n + n).join("")), /^#[0-9a-f]{6}$/.test(t) ? t : null;
}
function Qe(e) {
  const [t, n, o] = [1, 3, 5].map((r) => parseInt(e.slice(r, r + 2), 16) / 255).map((r) => r <= 0.03928 ? r / 12.92 : ((r + 0.055) / 1.055) ** 2.4);
  return 0.2126 * t + 0.7152 * n + 0.0722 * o;
}
const ye = (e) => Qe(e) < 0.2, tn = (e) => Qe(e) > 0.6;
class D extends Map {
  add(t, n = 1) {
    t && this.set(t, (this.get(t) || 0) + n);
  }
  ranked() {
    return [...this.entries()].sort((t, n) => n[1] - t[1]).map(([t]) => t);
  }
}
function me(e) {
  const t = String(e).split(",").map((r) => r.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean), n = t[0] || "Arial", o = t.slice(1).filter((r) => r.toLowerCase() !== n.toLowerCase());
  return { family: n, fallback: o.length ? o.join(", ") : "Arial, Helvetica, sans-serif" };
}
const Y = (e) => {
  const t = parseFloat(String(e ?? "").replace("px", ""));
  return Number.isFinite(t) ? t : null;
}, et = (e) => {
  const n = { normal: 400, bold: 700 }[String(e ?? "").trim().toLowerCase()] ?? parseInt(e, 10);
  return Number.isFinite(n) ? n : null;
};
function ze(e, t) {
  const n = /* @__PURE__ */ new Set();
  for (const o of e) Q(o, (r) => {
    if (!(r.tagName !== "mj-text" && r.tagName !== "mj-button") && r.attributes["font-family"] && me(r.attributes["font-family"]).family === t) {
      const u = et(r.attributes["font-weight"]);
      u && n.add(u);
    }
  });
  return [...n];
}
function nn(e, { bodyWidth: t, usedWeights: n = !1 } = {}) {
  const o = new D(), r = new D(), u = new D(), f = new D(), h = new D(), l = new D(), a = new D(), i = new D(), w = new D(), k = new D(), d = [];
  for (const v of e) {
    const U = (F, ee) => {
      const Z = se(F.attributes["background-color"]);
      Z && ["mj-wrapper", "mj-section", "mj-column"].includes(F.tagName) && ((ye(Z) ? r : (tn(Z), o)).add(Z), ee = Z);
      const I = F.attributes;
      if (F.tagName === "mj-text") {
        const V = se(I.color), J = String(F.content || "").replace(/<[^>]+>/g, "").trim().length || 1;
        V && (ee && ye(ee) ? f : u).add(V, J);
        const te = Y(I["font-size"]) || 13;
        d.push({ size: te, lh: I["line-height"], weight: I["font-weight"] || "400", len: J }), I["font-family"] && (te >= 22 ? k : w).add(I["font-family"], J);
      }
      F.tagName === "mj-button" && (h.add(se(I["background-color"])), l.add(se(I.color)), a.add(I["border-radius"]), i.add(I["font-size"]), I["font-family"] && w.add(I["font-family"], 5)), F.children.forEach((V) => U(V, ee));
    };
    U(v, null);
  }
  const c = o.ranked(), g = r.ranked(), x = u.ranked(), y = c[0] || "#ffffff", b = h.ranked()[0] || x[0] || "#000000", m = me(w.ranked()[0] || k.ranked()[0] || "Arial, Helvetica, sans-serif"), T = me(k.ranked()[0] || w.ranked()[0] || "Arial, Helvetica, sans-serif"), S = [...d].sort((v, U) => U.size - v.size)[0] || { size: 32, lh: "1.2", weight: "700" }, L = new D();
  d.filter((v) => v.size <= 18).forEach((v) => L.add(`${v.size}|${v.lh || ""}|${v.weight}`, v.len));
  const [z, A, _] = (L.ranked()[0] || "16||400").split("|"), H = (v, U) => {
    if (!v) return Math.round(U * 1.3);
    if (String(v).endsWith("px")) return Y(v);
    if (String(v).endsWith("%")) return Math.round(parseFloat(v) / 100 * U);
    const F = parseFloat(v);
    return F < 4 ? Math.round(F * U) : F;
  }, K = {
    color: {
      primary: b,
      secondary: g[0] || h.ranked()[1] || "#222222",
      accent: h.ranked()[1] || b,
      text: x[0] || "#000000",
      text_muted: x[1] || "#666666",
      background: c[1] || "#f2f2f2",
      surface: y,
      inverse: g[0] || "#222222",
      border: "#dddddd",
      link: x[0] || "#000000",
      button_bg: b,
      button_text: l.ranked()[0] || "#ffffff"
    },
    color_on: {},
    font: {
      heading: { family: T.family, fallback: T.fallback, weight: parseInt(S.weight, 10) || 700, webfont_url: Oe(T.family, [400, 700, parseInt(S.weight, 10) || 700, ...n ? ze(e, T.family) : []]) },
      body: { family: m.family, fallback: m.fallback, weight: parseInt(_, 10) || 400, webfont_url: Oe(m.family, [400, 700, parseInt(_, 10) || 400, ...n ? ze(e, m.family) : []]) }
    },
    type: {
      h1: { size: S.size, line_height: H(S.lh, S.size), weight: parseInt(S.weight, 10) || 700, space_after: 0 },
      body: { size: parseFloat(z), line_height: H(A, parseFloat(z)), weight: parseInt(_, 10) || 400, space_after: 0 },
      small: { size: 12, line_height: 18, weight: 400, space_after: 0 }
    },
    button: {
      radius: Y(a.ranked()[0]) ?? 4,
      padding_y: 12,
      padding_x: 24,
      font_size: Y(i.ranked()[0]) || 16,
      weight: 700,
      transform: "none",
      font: "body"
    },
    layout: { width: t || 600, gutter: 24, gutter_mobile: 16, section_spacing: 32 },
    logo: { src: "", alt: "", width: 140 }
  }, q = K.color.text, G = f.ranked()[0] || "#ffffff";
  for (const v of ["primary", "secondary", "accent", "surface", "background", "inverse"])
    K.color_on[v] = ye(K.color[v]) || v === "primary" ? v === "primary" ? K.color.button_text : G : q;
  return K;
}
const ke = {
  "mj-button:background-color": ["button_bg", "primary", "secondary", "accent"],
  "mj-button:color": ["button_text", "surface", "text"],
  "mj-text:color": ["text", "text_muted", "link", "primary", "button_text"],
  background: ["surface", "background", "inverse", "secondary", "primary", "accent"],
  other: ["text", "text_muted", "border", "primary", "surface", "background", "inverse", "secondary", "accent", "button_bg", "button_text", "link"]
};
function sn(e, t, n, o) {
  return (ke[`${e}:${t}`] || (t.includes("background") ? ke.background : ke.other)).find((u) => se(o.color[u]) === n) || null;
}
function on(e, t, n, { reservePageBackground: o = !1 } = {}) {
  const r = n.bodyStack, u = n.headStack;
  Q(e, (f) => {
    const h = f.attributes;
    for (const l of Gt) {
      const a = se(h[l]), i = a && sn(f.tagName, l, a, t);
      i && !(o && i === "background") && (h[l] = `{{tokens.color.${i}}}`);
    }
    h["font-family"] && (u && h["font-family"] === u ? h["font-family"] = "{{tokens.font.heading.stack}}" : r && h["font-family"] === r && (h["font-family"] = "{{tokens.font.body.stack}}"));
  });
}
function xe(e) {
  let t = String(e || "").trim();
  const n = /^<span\b[^>]*>([\s\S]*)<\/span>$/i.exec(t);
  return n && !/^<span\b[^>]*\bstyle\s*=/i.test(t) && !/<span\b/i.test(n[1]) && (t = n[1].trim()), t;
}
const pe = /\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}|\*\|[\s\S]*?\|\*|%%[\s\S]*?%%/, rn = [[/font-weight\s*:\s*(?:bold(?:er)?|[6-9]00)\b/i, "b"], [/font-style\s*:\s*italic\b/i, "i"], [/text-decoration[\w-]*\s*:[^;]*\bunderline\b/i, "u"], [/text-decoration[\w-]*\s*:[^;]*\bline-through\b/i, "s"]];
function an(e) {
  const t = [], n = (r) => [...r].reverse().map((u) => `</${u}>`).join("");
  return String(e).replace(/<(\/?)span\b([^<>]*)>/gi, (r, u, f) => {
    if (u) return `${r}${n(t.pop() || [])}`;
    const h = /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(f), l = h ? h[1] ?? h[2] : "", a = rn.filter(([i]) => i.test(l)).map(([, i]) => i);
    return t.push(a), `${a.map((i) => `<${i}>`).join("")}${r}`;
  }) + t.reverse().map(n).join("");
}
const cn = "eds-decor", ln = (e, t) => String(e.attributes["css-class"] || "").split(/\s+/).includes(t), un = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }, Fe = (e) => String(e ?? "").replace(/&(?:#x([0-9a-f]+)|#(\d+)|(amp|lt|gt|quot|apos));/gi, (t, n, o, r) => r ? un[r.toLowerCase()] : String.fromCodePoint(n ? parseInt(n, 16) : Number(o))), fn = (e, t) => {
  if (t?.tagName !== "mj-column" || (t.children || []).length !== 1) return !1;
  const n = e.replace(/<!--[\s\S]*?-->/g, "").trim();
  return !!n && !Ue(n) && !/^<\/?(?:tr|td|th|tbody|thead|tfoot)\b/i.test(n);
}, Be = ["font-family", "font-size", "font-weight", "line-height", "color", "align"], dn = { "font-family": "{{tokens.font.body.stack}}", "font-size": "{{tokens.type.small.size}}px", "line-height": "{{tokens.type.small.line_height}}px", color: "{{tokens.color.text}}" };
function mn(e, { isFirst: t, isLast: n, preserveSourceContent: o = !1, asDesigned: r = !1, editableBackgrounds: u = !1 }) {
  const f = [], h = /* @__PURE__ */ new Set(), l = (d) => {
    let c = d, g = 2;
    for (; h.has(c); ) c = `${d}_${g++}`;
    return h.add(c), c;
  }, a = { images: 0, columns: 0, texts: 0 }, i = [];
  Q(e, (d, c) => {
    const g = d.attributes;
    if (u && ["mj-wrapper", "mj-section"].includes(d.tagName) && g["background-url"]) {
      const x = l("background_image");
      f.push({ key: x, type: "image", label: "Background image", required: !0, default: { src: Fe(g["background-url"]), alt: "", decorative: !0 } }), g["background-url"] = `{{${x}.src}}`;
    }
    if (d.tagName === "mj-column" && a.columns++, g[Me] !== void 0) {
      delete g[Me], d.tagName === "mj-text" && a.texts++;
      return;
    }
    if (d.tagName === "mj-text") {
      const x = be(we(xe(d.content))).trim();
      if (x && Ue(x)) {
        const A = l("code");
        f.push({ key: A, type: "code", label: gt(x), hint: ht, default: x }), d.tagName = "mj-raw", d.attributes = {}, d.content = `{{{${A}}}}`, i.push(A);
        return;
      }
      const y = Wt(xe(d.content));
      if (!y) return;
      a.texts++;
      const b = Y(g["font-size"]) || 13, m = parseInt(g["font-weight"], 10) || 400, T = b >= 22 || b >= 18 && m >= 700, R = /<(a|b|strong|i|em|u|s|strike|span|br|sup|sub|ul|ol|li)\b/i.test(y), S = l(T ? "headline" : "text"), L = y.replace(/<[^>]+>/g, ""), z = R ? bt(o ? an(y) : y).html : pe.test(y) && !o ? y : be(we(y)).trim();
      f.push({
        key: S,
        group: `col${a.columns}`,
        type: R ? "rich_text" : "text",
        label: S.replace(/_/g, " ").replace(/^\w/, (A) => A.toUpperCase()),
        required: T,
        max_length: Math.max(40, Math.ceil(L.length * 2)),
        default: z
      }), d.content = R ? `{{{${S}}}}` : `{{${S}}}`;
    } else if (d.tagName === "mj-image" && r && ln(d, cn))
      g.alt = "";
    else if (d.tagName === "mj-image") {
      a.images++;
      const x = Y(g.width) || 600, y = l(t && x <= 260 && a.images === 1 ? "logo" : "image"), b = Fe(g.alt);
      if (f.push({
        key: y,
        group: `col${a.columns}`,
        type: "image",
        label: y.replace(/_/g, " ").replace(/^\w/, (m) => m.toUpperCase()),
        required: !!g.src,
        default: { src: g.src || "", alt: b, ...b ? {} : { decorative: !0 } }
      }), g.src = `{{${y}.src}}`, g.alt = `{{${y}.alt}}`, g.href !== void 0) {
        const m = l(`${y}_link`);
        f.push({ key: m, group: `col${a.columns}`, type: "link", label: "Image link", default: le(g.href) ? g.href : "" }), g.href = `{{${m}}}`;
      }
    } else if (d.tagName === "mj-button") {
      const x = l("button"), y = be(we(xe(d.content))).trim() || (o ? "" : "Find out more"), b = Pt(y, g.href), m = le(b) ? b : o ? "" : "https://example.com";
      f.push({ key: `${x}_label`, group: `col${a.columns}`, type: "text", label: "Button text", max_length: o ? Math.max(40, y.length * 2) : 40, default: y }), f.push({ key: `${x}_url`, group: `col${a.columns}`, type: "link", label: "Button link", ...o && !m ? {} : { required_if: `${x}_label` }, default: m }), d.content = `{{${x}_label}}`, g.href = `{{${x}_url}}`;
    } else if (d.tagName === "mj-raw") {
      const x = l("code"), y = String(d.content || "").trim();
      f.push({ key: x, type: "code", label: "ESP code", default: y });
      const b = Object.fromEntries(Be.filter((m) => g[m] !== void 0 && g[m] !== "").map((m) => [m, g[m]]));
      for (const m of Be) delete g[m];
      fn(y, c) && (d.tagName = "mj-text", d.attributes = { padding: "0px", ...dn, ...b }), d.content = `{{{${x}}}}`;
    } else if (d.tagName === "mj-social-element" && g.href !== void 0) {
      const x = l("social_link");
      f.push({ key: x, type: "link", label: "Social link", default: le(g.href) ? g.href : "" }), g.href = `{{${x}}}`;
    }
  });
  const w = JSON.stringify(e).toLowerCase();
  let k = "content";
  return f.some((d) => d.type === "code" && !i.includes(d.key)) ? k = "dynamic" : n || w.includes("unsubscribe") ? k = "footer" : t && f.some((d) => d.key === "logo") ? k = "header" : a.images && f.some((d) => d.key.startsWith("headline")) && f.some((d) => d.key.startsWith("button")) ? k = "hero" : a.columns >= 3 ? k = "multi_column" : a.columns === 2 && (k = "two_column"), { fields: f, category: k, counts: a, logic: i };
}
const tt = (e) => String(e ?? "").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim(), nt = /^(?:[$€£¥]\s?\d[\d.,]*|\d[\d.,]*\s?(?:USD|EUR|GBP))$/, Te = (e) => ["", "", "Second ", "Third ", "Fourth "][e] ?? `${e}th `;
function pn(e, t, n, o) {
  const r = String(e.default ?? ""), u = tt(r), f = Y(t.attributes["font-size"]) || 13, h = et(t.attributes["font-weight"]) || 400, l = (r.match(/<a\b/gi) || []).length;
  if (/coupon/i.test(r) && pe.test(r)) return "Coupon code";
  if (/unsubscribe|manage_pref|preferences/i.test(r)) return "Footer links";
  if (l >= 2) return o === "header" ? "Navigation links" : "Links";
  if (/^(?:©|\(c\)|copyright)/i.test(u)) return "Copyright and address";
  if (/^terms\b|\bterms\b.*\b(?:apply|below)\b|\bexclud/i.test(u)) return u.length > 120 ? "Terms" : "Terms note";
  if (nt.test(u.replace(pe, "0"))) return "Price";
  if (/\{%\s*today|\bexpires?\b/i.test(r)) return "Expiry";
  if (f >= 22 || f >= 18 && h >= 700) {
    const i = n.headline = (n.headline || 0) + 1;
    return i === 1 ? "Headline" : `${Te(i)}headline`;
  }
  if (!n.label && u.length <= 28 && !/[.!?]$/.test(u))
    return n.label = 1, "Label";
  const a = n.text = (n.text || 0) + 1;
  return a === 1 ? "Text" : `${Te(a)}text`;
}
function hn(e, t, n) {
  const o = new Map(t.map((c) => [c.key, c])), r = [];
  let u = null;
  Q(e, (c, g) => {
    c.tagName === "mj-column" && (u = { nodes: [], sideBySide: (g?.children || []).filter((x) => x.tagName === "mj-column").length > 1 }, r.push(u)), ["mj-text", "mj-image", "mj-button"].includes(c.tagName) && u && u.nodes.push(c);
  });
  const f = /\{\{\{?\s*([\w.]+?)(?:\.src)?\s*\}?\}\}/, h = (c) => c.tagName === "mj-image" ? f.exec(c.attributes.src || "")?.[1] : f.exec(c.content || "")?.[1], l = (c) => c.nodes.filter((g) => o.has(h(g))).map((g) => g.tagName).join("+"), a = /* @__PURE__ */ new Map();
  for (const c of r) {
    const g = l(c);
    g && c.sideBySide && a.set(g, (a.get(g) || 0) + 1);
  }
  const i = /* @__PURE__ */ new Map();
  let w = 0, k = 0;
  const d = (c, g) => {
    c.label = g;
  };
  for (const c of r) {
    const g = c.nodes.map((m) => ({ node: m, field: o.get(h(m)) })).filter((m) => m.field);
    if (!g.length) continue;
    const x = l(c);
    let y = "";
    if (c.sideBySide && a.get(x) > 1) {
      const m = g.some((_) => _.node.tagName === "mj-text" && nt.test(tt(_.field.default).replace(pe, "0"))), T = g.find((_) => _.node.tagName === "mj-image"), R = T && (Y(T.node.attributes.width) || 600) <= 96, S = g.every((_) => _.node.tagName === "mj-image"), L = m ? "Product" : R ? "Benefit" : S ? "Picture" : T ? "Tile" : "Column", z = `${L}|${x}`, A = (i.get(z) || 0) + 1;
      i.set(z, A), y = `${L} ${A}`;
    }
    const b = {};
    for (const { node: m, field: T } of g) {
      const R = (S) => y ? `${y} ${S[0].toLowerCase()}${S.slice(1)}` : S;
      if (m.tagName === "mj-image") {
        const S = Y(m.attributes.width) || 600, L = !y && !k && (n === "header" || n === "footer") && S <= 260;
        L && k++;
        const z = L ? "Logo" : S <= 96 ? "Icon" : y && g.every((H) => H.node.tagName === "mj-image") ? "" : n === "hero" && !y ? "Hero image" : "Image", A = z ? R(z) : y;
        d(T, A);
        const _ = /\{\{\s*([\w.]+)\s*\}\}/.exec(m.attributes.href || "")?.[1];
        _ && o.has(_) && d(o.get(_), `${A} link`);
      } else if (m.tagName === "mj-button") {
        w++;
        const S = y ? R("Button") : w === 1 ? "Button" : `${Te(w)}button`;
        d(T, `${S} text`);
        const L = /\{\{\s*([\w.]+)\s*\}\}/.exec(m.attributes.href || "")?.[1];
        L && o.has(L) && d(o.get(L), `${S} link`);
      } else {
        let S = pn(T, m, b, n);
        /^(?:Product|Tile)/.test(y) && (S === "Label" || S === "Headline") && (S = "Name"), d(T, R(S));
      }
    }
  }
  Q(e, (c) => {
    if (c.tagName !== "mj-social-element") return;
    const g = /\{\{\s*([\w.]+)\s*\}\}/.exec(c.attributes.href || "")?.[1], x = String(c.attributes.name || "").split("-")[0], y = { tiktok: "TikTok", youtube: "YouTube", x: "X", linkedin: "LinkedIn" }[x];
    g && o.has(g) && x && d(o.get(g), `${y || `${x[0].toUpperCase()}${x.slice(1)}`} link`);
  });
}
const He = (e) => String(e || "module").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 48) || "module", We = {
  header: "Header",
  footer: "Footer",
  hero: "Hero",
  dynamic: "Dynamic (ESP code)",
  multi_column: "Multi-column",
  two_column: "Two column",
  content: "Content"
};
function gn(e, t, n) {
  const o = (f) => {
    const h = e.search(new RegExp(`\\{\\{\\{?\\s*${f.key}(?![\\w])`));
    return h < 0 ? 1 / 0 : h;
  }, r = [...t];
  let u = -1;
  for (const f of n) {
    const h = u = Math.max(u, o(f)), l = r.findIndex((a) => o(a) > h);
    r.splice(l < 0 ? r.length : l, 0, f);
  }
  return r;
}
async function bn(e, { mjml2html: t, bodyWidth: n, preserveSourceContent: o = !1, reservePageBackground: r = !1, positional: u = !0, asDesigned: f = !1, editableBackgrounds: h = !1, imported: l = !1 } = {}) {
  const a = [];
  for (const b of e) {
    const { modules: m, bodyWidth: T } = Yt(l ? Lt(b.mjml) : b.mjml);
    m.forEach((R, S) => a.push({ name: m.length > 1 ? `${b.name || "Module"} ${S + 1}` : b.name, category: b.category, node: R, bw: T, responsive: b.responsive, fields: m.length === 1 ? b.fields : null }));
  }
  const i = nn(a.map((b) => b.node), { bodyWidth: n || a.find((b) => b.bw)?.bw, usedWeights: f });
  l && (i.button = Nt(i.button));
  const w = new D();
  a.forEach((b) => Q(b.node, (m) => m.attributes["font-family"] && w.add(m.attributes["font-family"])));
  const k = (b) => w.ranked().find((m) => me(m).family === b), d = { bodyStack: k(i.font.body.family), headStack: k(i.font.heading.family) }, c = /* @__PURE__ */ new Set(), g = [], x = [];
  for (const [b, m] of a.entries()) {
    const T = f ? ut(m.node) : null;
    en(m.node), on(m.node, i, d, { reservePageBackground: r });
    const R = mn(m.node, { isFirst: u && b === 0, isLast: u && b === a.length - 1, preserveSourceContent: o, asDesigned: f, editableBackgrounds: h }), { category: S, counts: L, logic: z } = R, A = m.fields?.length ? gn(fe(m.node), R.fields, structuredClone(m.fields)) : R.fields, _ = m.category && m.category !== "content" ? m.category : S;
    f && hn(m.node, A, _);
    let H = He(m.name || `${_}_${b + 1}`), K = 2;
    for (; c.has(H); ) H = `${He(m.name || _)}_${K++}`;
    c.add(H);
    const q = {
      key: H,
      name: m.name || `${We[_] || "Module"} ${b + 1}`,
      category: _,
      zone: _ === "header" ? "header" : _ === "footer" ? "footer" : "body",
      version: 1,
      description: `${We[_] || "Content"} module with ${L.columns || 1} column${L.columns === 1 ? "" : "s"}, ${L.texts} text block${L.texts === 1 ? "" : "s"} and ${L.images} image${L.images === 1 ? "" : "s"}. (Imported; description to be written.)`,
      fields: A,
      template: T?.length ? ft(fe(m.node), T) : fe(m.node),
      source: { imported: !0 }
    };
    z.length && !m.responsive?.length && (q.template = dt(q.template, z));
    const G = t ? await mt(q, i, { mjml2html: t }) : { ok: !0, issues: [] };
    x.push({ key: H, name: q.name, ok: G.ok, issues: G.issues }), g.push(q);
  }
  const y = g[0]?.fields.find((b) => b.key === "logo");
  return y && (i.logo = { src: y.default.src, alt: y.default.alt, width: 140 }), { tokens: i, components: g, report: x };
}
async function ps(e, { name: t = "Imported email", subject: n = "", preheader: o = "" } = {}) {
  const r = String(e ?? ""), { tokens: u, components: f, report: h } = await bn([{ mjml: r }], { mjml2html: wt, preserveSourceContent: !0, imported: !0 }), l = (a) => Et(new RegExp(`<${a}\\b[^>]*>([^<]{0,1000})</${a}>`).exec(r)?.[1] ?? "");
  return {
    designSystem: { name: t, tokens: u, components: f },
    document: {
      subject: n || l("mj-title"),
      preheader: o || l("mj-preview"),
      blocks: f.map((a, i) => ({ id: `b${i + 1}`, component: a.key, version: a.version, fields: {} }))
    },
    problems: h.flatMap((a) => a.issues.map((i) => ({ component: a.key, message: i })))
  };
}
const wn = /* @__PURE__ */ new Set(["if", "unless", "for", "case", "capture", "comment", "raw", "with", "block", "macro", "call", "filter", "spaceless", "tablerow", "verbatim", "autoescape", "ifchanged", "ifequal", "ifnotequal"]), yn = /* @__PURE__ */ new Set(["else", "elsif", "elif", "when", "empty"]), kn = /* @__PURE__ */ new Set(["assign", "set", "increment", "decrement", "cycle", "break", "continue", "include", "include_cached", "render", "import", "from", "extends", "load", "layout", "abort_message", "abort", "connected_content", "content_blocks", "catalog_items", "liquid", "module", "dnd_module", "require_css", "require_js", "do", "global", "local"]), xn = /* @__PURE__ */ new Set(["for", "tablerow", "each", "list", "items", "foreach", "repeat", "rssitems", "feeditems"]), $n = /* @__PURE__ */ new Set(["assign", "set", "capture", "increment", "decrement", "cycle", "global", "local", "do", "setting"]), Sn = /* @__PURE__ */ new Set(["include", "include_cached", "render", "import", "from", "extends", "load", "layout", "connected_content", "content_blocks", "catalog_items", "module", "dnd_module", "require_css", "require_js", "parse", "evaluate"]), _n = /* @__PURE__ */ new Set(["code", "raw", "abort", "abort_message", "liquid", "break", "continue", "stop", "require_css", "require_js"]), En = (e) => e === "comment" ? "comment" : xn.has(e) ? "loop" : $n.has(e) ? "variable" : Sn.has(e) ? "include" : _n.has(e) ? "code" : "condition", jn = /* @__PURE__ */ new Set(["if", "list", "switch", "macro", "function", "attempt", "compress", "items", "escape", "noescape", "autoesc", "noautoesc", "outputformat"]), Tn = /* @__PURE__ */ new Set(["else", "elseif", "case", "default", "recover", "sep", "on"]), vn = /* @__PURE__ */ new Set(["if", "foreach", "macro", "define"]), $ = (e, t, n, o = {}) => ({ kind: "logic", role: e, family: t, name: n, what: En(n), ...o });
function st(e) {
  const t = String(e || "");
  return {
    liquidEnds: new Set([...t.matchAll(/\{%-?\s*end([a-z_]\w{0,40})/gi)].map((n) => n[1].toLowerCase())),
    mailchimpEnds: new Set([...t.matchAll(/\*\|END:([a-z]\w{0,40})\|\*/gi)].map((n) => n[1].toLowerCase())),
    velocity: /#\{?(?:if|foreach|set|macro)\}?\s*\(/.test(t),
    zephyr: /\{\/(?:if|foreach)\}/.test(t)
  };
}
function Ln(e) {
  let t = e.slice(2, -2);
  t.startsWith("{") && t.endsWith("}") && (t = t.slice(1, -1)), t = t.replace(/^[~-]/, "").replace(/[~-]$/, "").trim();
  const n = (/^[#^/]\s*([\w.-]+)/.exec(t)?.[1] || "").toLowerCase();
  return t.startsWith("#") ? $("open", "hbs", n) : t === "^" || /^else\b/i.test(t) ? $("branch", "hbs", "else") : t.startsWith("^") ? $("open", "hbs", n) : t.startsWith("/") ? $("close", "hbs", n) : t.startsWith(">") ? $("standalone", "hbs", "include") : { kind: "tag" };
}
function Nn(e, t) {
  const n = e.slice(2, -2).replace(/^-/, "").replace(/-$/, "").trim(), o = (/^([a-z_]\w*)/i.exec(n)?.[1] || "").toLowerCase();
  return yn.has(o) ? $("branch", "liquid", o) : o.length > 3 && o.startsWith("end") ? $("close", "liquid", o.slice(3)) : wn.has(o) || t.liquidEnds.has(o) ? $("open", "liquid", o, o === "comment" ? { hides: !0 } : {}) : kn.has(o) ? $("standalone", "liquid", o) : o ? { kind: "tag" } : $("standalone", "liquid", "code");
}
function Cn(e, t) {
  const n = e.slice(2, -2), o = (/^([a-z]+):/i.exec(n)?.[1] || "").toLowerCase();
  return o === "if" || o === "ifnot" ? $("open", "mailchimp", "if") : o === "elseif" || o === "else" ? $("branch", "mailchimp", "if") : o === "end" ? $("close", "mailchimp", (/^end:(\w+)/i.exec(n)?.[1] || "").toLowerCase()) : ["interested", "notinterested", "rssitems", "feeditems", "feedblock", "rssblock"].includes(o) || o && t.mailchimpEnds.has(o) ? $("open", "mailchimp", o === "notinterested" ? "interested" : o) : { kind: "tag" };
}
function On(e) {
  let t = "", n = 0, o = e.indexOf("/*");
  for (; o !== -1; ) {
    const r = e.indexOf("*/", o + 2);
    if (r === -1) break;
    t += e.slice(n, o) + " ", n = r + 2, o = e.indexOf("/*", n);
  }
  return t + e.slice(n);
}
const $e = (e, t, n) => {
  const o = new RegExp(`\\b${t}\\b`, "i").exec(e), r = new RegExp(`\\b${n}$`, "i").exec(e);
  return !!o && !!r && r.index >= o.index + t.length;
};
function Rn(e) {
  const t = On(e.slice(3, -3)).trim();
  return /^ENDIF$/i.test(t) ? $("close", "ampscript", "if") : /^NEXT(?:\s+@\w+)?$/i.test(t) ? $("close", "ampscript", "for") : /^ELSE$/i.test(t) || /^ELSEIF\b/i.test(t) && $e(t, "ELSEIF", "THEN") ? $("branch", "ampscript", "if") : $e(t, "IF", "THEN") && !/\bENDIF\b/i.test(t) ? $("open", "ampscript", "if") : $e(t, "FOR", "DO") && !/\bNEXT\b/i.test(t) ? $("open", "ampscript", "for") : $("standalone", "ampscript", /\b(?:SET|VAR)\b/i.test(t) ? "set" : "code");
}
function An(e) {
  const t = (/^<\/?[#@]([\w.]+)/.exec(e)?.[1] || "").toLowerCase();
  return e[1] === "@" || e.startsWith("</@") ? $("standalone", "ftl", "include") : e.startsWith("</#") ? $("close", "ftl", t) : jn.has(t) && !e.endsWith("/>") ? $("open", "ftl", t) : Tn.has(t) ? $("branch", "ftl", t === "sep" ? "list" : "if") : $("standalone", "ftl", ["assign", "local", "global", "setting"].includes(t) ? "set" : ["include", "import"].includes(t) ? "include" : "code");
}
const In = /\{\{(?:[^{}\u0000]|\{(?![%#])[^{}\u0000]{0,200}\}){1,500}\}\}/y, Mn = /%%[A-Za-z_][\w .:-]{0,62}%%/y, zn = /\*\|[A-Za-z_][^|<>\u0000]{0,200}?\|\*/y, Fn = /\[\[[^[\]<>\u0000]{1,200}\]\]/y, Bn = /\[%[A-Za-z_]\w{0,60}%\]/y, Hn = /\{\$[A-Za-z_][\w.]{0,60}\}/y, Wn = /\$!?\{[^{}<>\u0000]{1,200}\}/y, Pn = /<\/?[#@][A-Za-z][\w.]{0,60}(?:\s[^<>\u0000]{0,500})?\/?>/y, Dn = /#\{?(if|elseif|foreach|set|macro|define|parse|include|evaluate)\}?\s*\((?:[^()<>\u0000]|\([^()<>\u0000]{0,200}\)){0,300}\)/y, qn = /#\{?(else|end|break|stop)\}?(?![\w])/y, Un = /\{(?:(if|elseif|foreach)\s[^{}<>\u0000]{1,300}|(else|\/if|\/foreach))\}/y, Xn = /%[A-Z][A-Z0-9_]{1,40}%/y, P = (e, t, n) => (e.lastIndex = n, e.exec(t)?.[0] ?? null);
function Kn(e, t = st(e)) {
  const n = [], o = /* @__PURE__ */ new Map(), r = (l, a) => {
    const i = o.get(l);
    if (i && i.from <= a && (i.at === -1 || i.at >= a)) return i.at;
    const w = e.indexOf(l, a);
    return o.set(l, { from: a, at: w }), w;
  }, u = (l, a, i, w) => {
    const k = r(i, l + a.length);
    return k !== -1 && k + i.length - l <= w ? e.slice(l, k + i.length) : null;
  }, f = /[{%*[$<#]/g;
  let h;
  for (; h = f.exec(e); ) {
    const l = h.index, a = e.slice(l, l + 5);
    let i = null, w = null;
    if (a.startsWith("{{!--"))
      i = u(l, "{{!--", "--}}", 4e3), w = i && $("standalone", "hbs", "comment");
    else if (a.startsWith("{{!"))
      i = u(l, "{{!", "}}", 2e3), w = i && $("standalone", "hbs", "comment");
    else if (a.startsWith("{{"))
      i = P(In, e, l), w = i && Ln(i);
    else if (a.startsWith("{%"))
      i = u(l, "{%", "%}", 1500), w = i && Nn(i, t);
    else if (a.startsWith("{#"))
      i = u(l, "{#", "#}", 2e3), w = i && $("standalone", "jinja", "comment");
    else if (a.startsWith("{$"))
      i = P(Hn, e, l), w = i && { kind: "tag" };
    else if (a[0] === "{" && t.zephyr) {
      i = P(Un, e, l);
      const k = i && /^\{\/?(\w+)/.exec(i)[1];
      w = i ? i[1] === "/" ? $("close", "zephyr", k) : k === "else" || k === "elseif" ? $("branch", "zephyr", "if") : $("open", "zephyr", k) : null;
    } else if (a.startsWith("%%["))
      i = u(l, "%%[", "]%%", 2e4), w = i && Rn(i);
    else if (a.startsWith("%%="))
      i = u(l, "%%=", "=%%", 2e3), w = i && { kind: "tag" };
    else if (a.startsWith("%%"))
      i = P(Mn, e, l), i && /\s%%$/.test(i) && (i = null), w = i && { kind: "tag" };
    else if (a[0] === "%")
      i = P(Xn, e, l), i && (/[\w%]/.test(e[l - 1] || "") || /[\w%]/.test(e[l + i.length] || "")) && (i = null), w = i && { kind: "tag" };
    else if (a.startsWith("*|"))
      i = P(zn, e, l), w = i && Cn(i, t);
    else if (a.startsWith("[["))
      i = P(Fn, e, l), w = i && { kind: "tag" };
    else if (a.startsWith("[%"))
      i = P(Bn, e, l), w = i && { kind: "tag" };
    else if (a[0] === "$")
      i = P(Wn, e, l), w = i && { kind: "tag" };
    else if (a.startsWith("<%"))
      i = u(l, "<%", "%>", 4e3), i && (w = i[2] === "=" ? { kind: "tag", asText: !0 } : /^<%(?:#|--)/.test(i) ? $("standalone", "erb", "comment") : $("standalone", "erb", /\b(?:for|foreach|while|each)\b/.test(i) ? "for" : /\b(?:if|else|elsif|unless|switch|case)\b/.test(i) ? "if" : "code"));
    else if (a[0] === "<")
      i = P(Pn, e, l), w = i && An(i);
    else if (a[0] === "#" && t.velocity) {
      const k = P(Dn, e, l), d = k ? null : P(qn, e, l);
      i = k || d;
      const c = i ? /#\{?(\w+)/.exec(i)[1].toLowerCase() : "";
      w = i ? vn.has(c) ? $("open", "velocity", c) : c === "else" || c === "elseif" ? $("branch", "velocity", "if") : c === "end" ? $("close", "velocity", "end") : $("standalone", "velocity", c === "set" ? "set" : c === "parse" || c === "include" || c === "evaluate" ? "include" : "code") : null;
    }
    i && w && !i.includes("\0") && (w.kind === "tag" && /[<>]/.test(i) && (w = { kind: "tag", asText: !0 }), n.push({ start: l, end: l + i.length, text: i, ...w }), f.lastIndex = l + i.length);
  }
  return n;
}
function Se(e) {
  const t = [], n = [], o = [];
  for (const r of e) {
    if (r.kind !== "logic") continue;
    if (r.role === "open") {
      o.push(r), t.push(r);
      continue;
    }
    if (r.role === "standalone") {
      t.push(r);
      continue;
    }
    const u = o.findLastIndex((f) => f.family === r.family && (r.role === "branch" || r.family === "velocity" || f.name === r.name));
    if (u === -1) {
      t.push(r);
      continue;
    }
    if (r.role === "close") {
      const [f] = o.splice(u);
      f.hides && n.push([f.end, r.start]);
    }
  }
  return { pieces: t, hidden: n };
}
class W extends Error {
  constructor(t, n) {
    super(n), this.name = "OwnEmailError", this.status = t;
  }
}
const Gn = 2, Vn = 256 * 1024, Yn = 1e4, Zn = 100, Jn = 100, Qn = 4e3, es = 5e3, it = 30, ts = /* @__PURE__ */ new Set(["head", "title", "script", "style", "iframe", "frame", "frameset", "form", "input", "textarea", "select", "button", "object", "embed", "applet", "svg", "math", "canvas", "video", "audio", "source", "track", "template", "noscript", "link", "meta", "base"]), ot = /* @__PURE__ */ new Set(["p", "div", "section", "article", "header", "footer", "main", "aside", "blockquote", "address", "ul", "ol", "li", "dl", "dt", "dd", "table", "thead", "tbody", "tfoot", "tr", "td", "th", "h1", "h2", "h3", "h4", "h5", "h6", "hr", "pre"]), de = { b: "strong", strong: "strong", i: "em", em: "em", u: "u", sup: "sup", sub: "sub", h1: "strong", h2: "strong", h3: "strong", h4: "strong", h5: "strong", h6: "strong", th: "strong" }, ns = /* @__PURE__ */ new Set(["", "html", "body", "span", "a", "img", "br", ...ot, ...Object.keys(de)]), Pe = { "esi:include": "include", "esi:inline": "include", "esi:eval": "include", "esi:choose": "condition", "esi:try": "code" }, De = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ss = /^(?:\{\{[\s\S]*\}\}|\{%[\s\S]*%\}|%%=[\s\S]*=%%)$/, qe = (e) => Xe(String(e || ""), "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
function ce(e, t) {
  return $t(String(e || "").split(";").map((n) => n.split(":")).find(([n]) => n.trim().toLowerCase() === t)?.slice(1).join(":") || "").trim().toLowerCase();
}
function is(e) {
  const t = e.attrs;
  return Object.hasOwn(t, "hidden") || t["aria-hidden"]?.toLowerCase() === "true" || /(?:^|[\s_-])preheader(?:$|[\s_-])/i.test(`${t.id || ""} ${t.class || ""}`) || ce(t.style, "display") === "none" || /^(hidden|collapse)$/.test(ce(t.style, "visibility")) || /^(0|0\.0+)$/.test(ce(t.style, "opacity")) || /^(0|0px)$/.test(ce(t.style, "max-height"));
}
function os(e) {
  const t = { tag: "", attrs: {}, children: [], commentsRemoved: 0 }, n = [t];
  let o = 0;
  const r = () => {
    if (++o > Yn) throw new W(422, "This HTML is too complex. Import a simpler email with at most 10,000 HTML nodes.");
  }, u = (h) => {
    const l = n.at(-1).children;
    l.at(-1)?.text !== void 0 ? l.at(-1).text += h : (r(), l.push({ text: h }));
  }, f = new _t({
    onopentag(h, l) {
      if (r(), n.length > Zn) throw new W(422, "This HTML is nested too deeply. Import a simpler static email (at most 100 nested elements).");
      const a = { tag: h, attrs: l, children: [] };
      n.at(-1).children.push(a), n.push(a);
    },
    onclosetag() {
      n.length > 1 && n.pop();
    },
    ontext: u,
    oncomment(h) {
      if (/^<\/[#@]/.test(e.slice(f.startIndex, f.startIndex + 3))) return u(`</${h}>`);
      r(), t.commentsRemoved++;
    },
    onprocessinginstruction() {
      r();
    }
  }, { decodeEntities: !0, lowerCaseTags: !0, lowerCaseAttributeNames: !0 });
  return f.end(e), t;
}
function rs() {
  return { note: "", keptCount: 0, keptTags: [], textOnlyCount: 0, textOnlyTags: [], logicCount: 0, logicKinds: {}, logic: [], removedLinksCount: 0, removedLinks: [], neutralized: 0 };
}
const oe = (e, t = 80) => {
  const n = String(e || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  return n.length > t ? `${n.slice(0, t - 1)}…` : n;
}, _e = (e, t) => {
  e.length < it && !e.includes(t) && e.push(t);
}, re = (e, t, n = `${t}s`) => `${e} ${e === 1 ? t : n}`;
function as(e) {
  const t = e.logicKinds.comment || 0, n = e.logicCount - t, o = e.keptCount && `kept ${re(e.keptCount, "merge tag")} as written`, r = n && `removed ${re(n, "piece")} of template logic, keeping the content inside ${n === 1 ? "it" : "them"} from every branch`, u = [];
  return (o || r) && u.push(`We ${[o, r].filter(Boolean).join(" and ")}.`), o && u.push("Merge tags work when you export to the same platform."), r && u.push("Use Show when on a block to make it conditional again."), t && u.push(`We ${o || r ? "also " : ""}removed ${re(t, "template comment")}.`), e.textOnlyCount && u.push(`${re(e.textOnlyCount, "tag")} such as ${e.textOnlyTags[0]} ${e.textOnlyCount === 1 ? "is" : "are"} kept as plain text: Builder’s text can’t hold ${e.textOnlyCount === 1 ? "it" : "them"} as a working tag.`), e.neutralized && u.push(`{{@ was changed to {{ @ in ${re(e.neutralized, "place")}, so it isn’t read as a Builder merge tag.`), u.join(" ");
}
function cs({ html: e, name: t } = {}, n, { keepImage: o = () => null } = {}) {
  if (typeof e != "string" || !e.trim()) throw new W(400, "Choose a non-empty HTML email file.");
  const r = yt(e);
  if (r > Vn) throw new W(413, "This HTML file is too large. Choose a file smaller than 256 KB.");
  if (t !== void 0 && (typeof t != "string" || t.length > 120)) throw new W(400, "Use an email name of 120 characters or fewer.");
  const u = os(e);
  let f = "";
  const h = (s) => {
    s.tag === "title" && !f && (f = s.children.filter((p) => p.text !== void 0).map((p) => p.text).join("")), s.children?.forEach(h);
  };
  h(u);
  const l = qe(t) || qe(f) || "Imported email";
  if (l.length > 120) throw new W(422, "The HTML title is longer than 120 characters. Enter a shorter email name and try again.");
  const a = n?.components?.find((s) => s.key === "ueds_basic_text"), i = n?.components?.find((s) => s.key === "ueds_basic_image"), w = i?.fields?.find((s) => s.key === "image")?.default?.src;
  if (!a || !i || !/^https?:\/\//.test(w || "")) throw new W(500, "The starter design system is unavailable. Please try again later.");
  const k = [], d = rs(), c = { warnings: [], importedBlocks: 0, imagesToReplace: 0, removedElements: 0, hiddenElements: 0, trackingImagesRemoved: 0, tablesFlattened: 0, linksRemoved: 0, commentsRemoved: u.commentsRemoved, unknownElements: 0, templateCode: d }, g = st(e);
  let x = 0;
  const y = (s) => {
    const p = Kn(s, g);
    if (x += p.length, x > es) throw new W(422, "This email has more template code than we can import (over 5,000 merge tags and pieces of logic). Import a shorter email; no partial email has been saved.");
    return p;
  }, b = (s, p = !0) => s.replace(/\{\{@/g, () => (p && d.neutralized++, "{{ @")), m = (s) => {
    d.logicCount++, d.logicKinds[s.what] = (d.logicKinds[s.what] || 0) + 1, d.logic.length < it && d.logic.push({ kind: s.what, code: oe(s.text) });
  }, T = (s) => s.asText ? { text: s.text, textOnly: s.text } : { tag: s.text, kept: oe(b(s.text, !1), 60) }, R = (s) => {
    if (s.tag === void 0 || !s.tag.includes('"')) return s;
    if (s.tag.includes("'") || !ss.test(s.tag)) return null;
    const p = s.tag.replace(/"/g, "'");
    return { ...s, tag: p, kept: oe(b(p, !1), 60) };
  }, S = /* @__PURE__ */ new WeakSet(), L = (s) => {
    for (const p of s)
      S.has(p) || (S.add(p), p.kept && (d.keptCount++, _e(d.keptTags, p.kept)), p.textOnly && (d.textOnlyCount++, _e(d.textOnlyTags, oe(p.textOnly, 60))));
  };
  function z(s) {
    const p = String(s ?? "").trim();
    if (!p || /[\u0000-\u001f\u007f]/.test(p)) return null;
    const j = /^(?:https?:\/\/|mailto:|tel:)/i.test(p), C = (B) => le(B) && !St(B).some(([ue, ie]) => B.slice(ue, ie).includes('"')), N = y(p);
    if (!N.length) return j && !/\s/.test(p) && C(p) ? { href: p, parts: [] } : null;
    const E = () => (d.removedLinksCount++, _e(d.removedLinks, oe(p)), null);
    if (N.some((B) => B.kind === "logic" || B.asText) || /(?:javascript|vbscript)\s*:/i.test(p)) return E();
    let O = "", X = 0;
    const M = [];
    for (const B of N) {
      const ue = p.slice(X, B.start), ie = R(T(B));
      if (/\s/.test(ue) || !ie) return E();
      O += ue + ie.tag, M.push(ie), X = B.end;
    }
    return /\s/.test(p.slice(X)) ? E() : (O += p.slice(X), C(b(O, !1)) ? { href: O, parts: M } : E());
  }
  function A(s) {
    const p = String(s || "").replace(De, ""), j = y(p);
    Se(j).pieces.forEach(m);
    const C = (M) => Xe(M, "");
    let N = "", E = 0;
    const O = [];
    for (const M of j) {
      if (N += C(p.slice(E, M.start)), M.kind === "logic") N += M.role === "branch" ? " " : "";
      else {
        const B = R(T(M)) || { ...T(M), tag: M.text.replace(/"/g, "”") };
        O.push(B), N += B.tag ?? B.text;
      }
      E = M.end;
    }
    N += C(p.slice(E)), L(O);
    const X = b(N.replace(/\s+/g, " ").trim());
    return kt(X, (M) => M.includes("'") ? M.replace(/"/g, "”") : M.replace(/"/g, "'"));
  }
  const _ = [], H = [];
  function K(s, p = []) {
    if (s.text !== void 0) {
      _.push({ text: s.text.replace(De, ""), marks: p });
      return;
    }
    if (ts.has(s.tag)) {
      c.removedElements++;
      return;
    }
    if (is(s)) {
      c.hiddenElements++;
      return;
    }
    const j = s.tag.startsWith("esi:");
    j && Pe[s.tag] && H.push({ what: Pe[s.tag], text: `<${s.tag}>` }), !ns.has(s.tag) && !j && c.unknownElements++, s.tag === "table" && c.tablesFlattened++;
    const C = ot.has(s.tag);
    if (C && _.push({ flush: !0 }), s.tag === "img") {
      if (["width", "height"].map((O) => s.attrs[O] || ce(s.attrs.style, O)).some((O) => /^\d+(?:\.\d+)?(?:px)?$/.test(O) && parseFloat(O) <= 1)) {
        c.trackingImagesRemoved++;
        return;
      }
      _.push({ image: s.attrs, marks: p });
      return;
    }
    if (s.tag === "br") {
      _.push({ br: !0 });
      return;
    }
    let N = p;
    if (de[s.tag] && (N = [...p, { open: `<${de[s.tag]}>`, close: `</${de[s.tag]}>` }]), s.tag === "a") {
      const E = z(s.attrs.href);
      E ? N = [...p.filter((O) => !O.href), { open: `<a href="${Ce(E.href)}">`, close: "</a>", href: E.href, parts: E.parts }] : c.linksRemoved++;
    }
    s.children.forEach((E) => K(E, N)), C && _.push({ flush: !0 });
  }
  K(u);
  const q = [];
  let G = 0, v = null;
  const U = [];
  for (const s of _) {
    if (s.text === void 0) {
      s.at = G, v = null;
      continue;
    }
    v || U.push(v = { start: G, text: "" }), s.start = G, v.text += s.text, G += s.text.length, s.end = G;
  }
  for (const { start: s, text: p } of U) for (const j of y(p)) q.push({ ...j, start: j.start + s, end: j.end + s });
  const { hidden: F } = Se(q.filter((s) => s.hides || s.role === "close" && s.family === "liquid" && s.name === "comment")), ee = (s, p = s) => F.some(([j, C]) => s >= j && p <= C), Z = q.filter((s) => !ee(s.start, s.end));
  Se(Z).pieces.forEach(m), H.forEach(m);
  const I = [
    ...F.filter(([s, p]) => p > s).map(([s, p]) => ({ start: s, end: p, parts: [] })),
    ...Z.map((s) => ({ start: s.start, end: s.end, parts: s.kind === "logic" ? s.role === "branch" ? [{ text: " " }] : [] : [T(s)] }))
  ].sort((s, p) => s.start - p.start);
  let V = 0;
  for (const s of _) {
    if (s.text === void 0) {
      s.image && ee(s.at) && (s.dropped = !0);
      continue;
    }
    for (; V < I.length && I[V].end <= s.start; ) V++;
    const p = [];
    let j = s.start;
    for (let C = V; C < I.length && I[C].start < s.end; C++) {
      const N = I[C];
      N.start > j && p.push({ text: s.text.slice(j - s.start, N.start - s.start) }), N.start >= s.start && p.push(...N.parts), j = Math.max(j, Math.min(N.end, s.end));
    }
    j < s.end && p.push({ text: s.text.slice(j - s.start) }), s.parts = p;
  }
  let J = "", te = 0, he = !1;
  function Ne(s, p) {
    if (k.length >= Jn) throw new W(422, "This email creates more than 100 editable blocks. Import a shorter email; no partial email has been saved.");
    if (xt(s, p, n.tokens).errors.length) throw new W(422, "Some imported content exceeds the editable field limits. Shorten the copy or image descriptions and try again.");
    k.push({ id: `import_${k.length + 1}`, component: s.key, version: s.version, fields: p });
  }
  function ge() {
    he && Ne(a, { body: b(J.trim()) }), J = "", te = 0, he = !1;
  }
  function rt(s, p) {
    let j = "", C = 0, N = !1;
    for (const E of s) {
      const O = E.tag !== void 0 ? E.tag.replace(/[\t\n\r\f]/g, " ") : E.text.replace(/\s+/g, " ");
      if (!O) continue;
      const X = j.endsWith(" ") && E.tag === void 0 ? O.replace(/^ /, "") : O;
      C += X.length, N ||= E.tag !== void 0 || !!X.trim(), j += E.tag !== void 0 ? X.replace(/&/g, "&amp;") : Ce(X);
    }
    if (j) {
      if (L(s), p.forEach((E) => E.parts && L(E.parts)), te += C, te > Qn) throw new W(422, "A text section is longer than 4,000 characters. Split it into shorter paragraphs in the source and try again; no partial email has been saved.");
      he ||= N, J += p.map((E) => E.open).join("") + j + [...p].reverse().map((E) => E.close).join("");
    }
  }
  for (const s of _)
    if (s.flush) ge();
    else if (s.br)
      J += "<br />", te++;
    else if (s.image) {
      if (s.dropped) continue;
      ge();
      const p = A(s.image.alt);
      if (p.length > 1e3) throw new W(422, "An image description is too long. Shorten its alt text to 1,000 characters or fewer.");
      const j = [...s.marks].reverse().find((O) => O.href);
      j && L(j.parts);
      const C = j && b(j.href), N = o(s.image.src), E = N ? { src: N, alt: p, ...p ? {} : { decorative: !0 } } : { src: w, alt: p || "Replace this placeholder with your image and alt text" };
      Ne(i, { image: E, ...C ? { image_link: C } : {} }), N || c.imagesToReplace++;
    } else rt(s.parts, s.marks);
  if (ge(), !k.length) throw new W(422, "No visible email content was found. Export a static HTML email containing readable text or images.");
  return c.importedBlocks = k.length, d.note = as(d), d.note && c.warnings.push(d.note), c.warnings.push("This is a content import, not a visual copy. Layout, columns, colors, fonts and CSS are replaced by the starter design system. Review every block before using it."), c.warnings.push("Subject and preheader are blank. Add them before exporting; check footer details and unsubscribe links for your sending platform."), c.commentsRemoved && c.warnings.push(`${c.commentsRemoved} HTML comment(s), including any conditional Outlook markup, were omitted.`), c.unknownElements && c.warnings.push(`${c.unknownElements} unsupported element wrapper(s) were removed; their readable content was retained. Review their meaning and layout.`), c.tablesFlattened && c.warnings.push(`${c.tablesFlattened} table(s) were flattened into blocks in source order. Columns and complex table layouts need rebuilding.`), c.imagesToReplace && c.warnings.push(`${c.imagesToReplace} image(s) use safe placeholders. Replace them with your own hosted assets; original image URLs were not fetched or saved.`), c.removedElements && c.warnings.push(`${c.removedElements} unsupported or non-content element(s), including head content, scripts, styles or forms, were removed.`), c.hiddenElements && c.warnings.push(`${c.hiddenElements} hidden or preheader region(s) were skipped. CSS-only visibility cannot be reproduced; review the imported content.`), c.trackingImagesRemoved && c.warnings.push(`${c.trackingImagesRemoved} tracking-size image(s) were omitted.`), c.linksRemoved && c.warnings.push(`${c.linksRemoved} unsupported or missing link destination(s) were removed; their visible copy was kept.`), {
    name: l,
    document: { format: "eds-email/1", subject: "", preheader: "", blocks: k },
    report: c,
    source: { type: "own-email-html", sha256: jt("sha256").update(e).digest("hex"), bytes: r, importerVersion: Gn }
  };
}
function hs(e, t, { name: n, subject: o = "", preheader: r = "", keepImage: u } = {}) {
  const { name: f, document: h, report: l } = cs({ html: e, name: n }, t, { ...u ? { keepImage: u } : {} });
  return { name: f, document: { subject: o, preheader: r, blocks: h.blocks }, report: l };
}
export {
  W as OwnEmailError,
  hs as importHtml,
  ps as importMjml
};
