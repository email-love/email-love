import { c as D, a as K, b as L, l as $ } from "./edsComponentEditing-DydNMWqO.js";
import { n as z } from "./edsContent-B48V_YkK.js";
const N = 50, q = 256 * 1024, O = { spaceAbove: K, padding: D }, F = /* @__PURE__ */ new Set(["id", "component", "version", "fields", "showWhen", ...Object.keys(O)]), A = (e, t) => JSON.stringify(e) === JSON.stringify(t), B = (e) => Array.isArray(e) ? e.map(B) : e !== null && typeof e == "object" ? Object.fromEntries(Object.keys(e).sort().map((t) => [t, B(e[t])])) : e, Y = (e, t) => A(B(e ?? null), B(t ?? null)), E = (e, t) => !O[e](t).error, P = /^[a-zA-Z_]\w{0,80}$/, x = (e) => typeof e == "string" && P.test(e) && !["__proto__", "prototype", "constructor"].includes(e);
function te(e, t, { savedName: r, draftName: o } = {}) {
  if (!e || !t) return null;
  for (const f of /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(t)]))
    if (!["blocks", "subject", "preheader"].includes(f) && !A(e[f], t[f])) return null;
  const l = [], u = {};
  o !== void 0 && o !== r && (u.name = o), (t.subject || "") !== (e.subject || "") && (u.subject = t.subject || ""), (t.preheader || "") !== (e.preheader || "") && (u.preview = t.preheader || ""), Object.keys(u).length && l.push({ type: "setMeta", ...u });
  const b = e.blocks || [], s = t.blocks || [], i = new Map(b.map((f) => [f.id, f])), p = new Set(s.map((f) => f.id));
  if (p.size !== s.length) return null;
  for (const f of b) p.has(f.id) || l.push({ type: "remove", blockId: f.id });
  const y = b.map((f) => f.id).filter((f) => p.has(f));
  for (let f = 0; f < s.length; f++) {
    const a = s[f], k = f === 0 ? null : s[f - 1].id, S = () => y.splice(k === null ? 0 : y.indexOf(k) + 1, 0, a.id), m = i.get(a.id);
    if (!m) {
      l.push({ type: "insert", block: a, afterBlockId: k }), S();
      continue;
    }
    if ([...Object.keys(a), ...Object.keys(m)].some((n) => !F.has(n)) || m.component !== a.component || m.version !== a.version) return null;
    const h = y.indexOf(a.id);
    (k === null ? h === 0 : y[h - 1] === k) || (y.splice(h, 1), S(), l.push({ type: "move", blockId: a.id, afterBlockId: k })), A(m.showWhen ?? null, a.showWhen ?? null) || l.push({ type: "showWhen", blockId: a.id, value: a.showWhen ?? null });
    for (const n of Object.keys(O)) Y(m[n], a[n]) || l.push({ type: n, blockId: a.id, value: a[n] ?? null });
    const I = m.fields || {}, c = a.fields || {};
    for (const n of /* @__PURE__ */ new Set([...Object.keys(I), ...Object.keys(c)]))
      if (!A(I[n], c[n])) {
        if (!Object.hasOwn(c, n)) {
          if (!x(n)) return null;
          l.push({ type: "unset", blockId: a.id, path: n });
          continue;
        }
        l.push({ type: "set", blockId: a.id, path: n, value: c[n] });
      }
  }
  return l.length > N || JSON.stringify(l).length > q ? null : l;
}
const M = /^[a-zA-Z0-9_-]{1,40}$/, W = (e) => e === null || typeof e == "string" && M.test(e), v = (e) => e !== null && typeof e == "object" && !Array.isArray(e);
function ne(e) {
  if (!Array.isArray(e) || !e.length || e.length > N) return null;
  try {
    if (JSON.stringify(e).length > q) return null;
  } catch {
    return null;
  }
  for (const t of e) {
    if (!v(t)) return null;
    if (t.type === "setMeta") {
      if (["name", "subject", "preview"].some((r) => t[r] !== void 0 && typeof t[r] != "string")) return null;
      continue;
    }
    if (t.type === "insert") {
      if (!v(t.block) || !M.test(t.block.id || "") || typeof t.block.component != "string" || !v(t.block.fields || {}) || !W(t.afterBlockId ?? null) || Object.keys(O).some((r) => !E(r, t.block[r] ?? null))) return null;
      continue;
    }
    if (!M.test(t.blockId || "")) return null;
    if (t.type !== "remove") {
      if (t.type === "move") {
        if (!W(t.afterBlockId ?? null)) return null;
        continue;
      }
      if (t.type === "set") {
        if (!x(t.path) || !Object.hasOwn(t, "value")) return null;
        continue;
      }
      if (t.type === "unset") {
        if (!x(t.path)) return null;
        continue;
      }
      if (t.type === "showWhen") {
        if (t.value !== null && !v(t.value)) return null;
        continue;
      }
      if (Object.hasOwn(O, t.type)) {
        if (!Object.hasOwn(t, "value") || !E(t.type, t.value)) return null;
        continue;
      }
      return null;
    }
  }
  return e;
}
function C(e, t, { name: r } = {}) {
  const o = structuredClone(e);
  o.blocks = o.blocks || [];
  let l = r;
  const u = (s) => o.blocks.findIndex((i) => i.id === s), b = (s, i) => {
    const p = i === null ? 0 : u(i);
    o.blocks.splice(i === null ? 0 : p < 0 ? o.blocks.length : p + 1, 0, s);
  };
  for (const s of t || [])
    if (s.type === "setMeta")
      s.name !== void 0 && (l = s.name), s.subject !== void 0 && (o.subject = s.subject), s.preview !== void 0 && (o.preheader = s.preview);
    else if (s.type === "remove") {
      const i = u(s.blockId);
      i >= 0 && o.blocks.splice(i, 1);
    } else if (s.type === "insert")
      u(s.block.id) < 0 && b(structuredClone(s.block), s.afterBlockId);
    else if (s.type === "move") {
      const i = u(s.blockId);
      if (i < 0) continue;
      const [p] = o.blocks.splice(i, 1);
      b(p, s.afterBlockId);
    } else if (s.type === "set") {
      const i = o.blocks[u(s.blockId)];
      i && (i.fields = { ...i.fields || {}, [s.path]: structuredClone(s.value) });
    } else if (s.type === "unset") {
      const i = o.blocks[u(s.blockId)];
      i?.fields && Object.hasOwn(i.fields, s.path) && (i.fields = Object.fromEntries(Object.entries(i.fields).filter(([p]) => p !== s.path)));
    } else if (s.type === "showWhen") {
      const i = o.blocks[u(s.blockId)];
      i && s.value ? i.showWhen = structuredClone(s.value) : i && delete i.showWhen;
    } else if (Object.hasOwn(O, s.type)) {
      const i = o.blocks[u(s.blockId)], { value: p } = O[s.type](s.value);
      i && p ? i[s.type] = p : i && delete i[s.type];
    }
  return { document: o, name: l };
}
const w = (e) => e === void 0 ? void 0 : JSON.parse(JSON.stringify(e)), g = (e, t) => (e?.blocks || []).findIndex((r) => r.id === t), J = (e, t) => Math.max(0, Math.min(t, e)), _ = () => `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
function R(e, t = _()) {
  const r = L(e) ? {} : {
    ...Object.fromEntries($(e).map((o) => [o.key, o.field?.starting_content === !0 ? w(o.field.default) : []])),
    // A new row starts transparent, as Beefree's do: the email's Content background shows through.
    ...e.localLayoutSupported === !0 ? { layout_style: z() } : {}
  };
  return { id: t, component: e.key, version: e.version, fields: r };
}
function X(e, t, r = null) {
  const o = [...e.blocks || []];
  return o.splice(r == null ? o.length : J(r, o.length), 0, w(t)), { ...e, blocks: o };
}
function Z(e, t, r) {
  const o = g(e, t);
  return o < 0 ? e : T(e, t, o + r);
}
function T(e, t, r) {
  const o = g(e, t);
  if (o < 0) return e;
  const l = [...e.blocks], [u] = l.splice(o, 1);
  return l.splice(J(r, l.length), 0, u), { ...e, blocks: l };
}
function G(e, t, r = _()) {
  const o = g(e, t);
  if (o < 0) return e;
  const l = [...e.blocks];
  return l.splice(o + 1, 0, { ...w(l[o]), id: r }), { ...e, blocks: l };
}
function U(e, t) {
  return g(e, t) < 0 ? e : { ...e, blocks: e.blocks.filter((r) => r.id !== t) };
}
function H(e, t, r) {
  const o = g(e, t);
  if (o < 0) return e;
  const l = [...e.blocks], u = { ...l[o].fields, ...w(r) };
  for (const [b, s] of Object.entries(r || {})) s === void 0 && delete u[b];
  return l[o] = { ...l[o], fields: u }, { ...e, blocks: l };
}
function Q(e, { subject: t, preheader: r } = {}) {
  return { ...e, ...t !== void 0 ? { subject: String(t) } : {}, ...r !== void 0 ? { preheader: String(r) } : {} };
}
function se({ document: e, historyLimit: t = 100, mergeWithin: r = 1e3, now: o = Date.now } = {}) {
  let l = w(e) || { subject: "", preheader: "", blocks: [] }, u = [], b = [], s = null, i = 0, p = null, y = 0, f = [];
  const a = /* @__PURE__ */ new Set(), k = (c = {}) => {
    for (const n of a) n(l, c);
  }, S = (c) => f.filter((n) => n.seq > c.seq).reduce((n, d) => C(n, d.ops).document, c.doc), m = () => {
    const c = Math.min(y, ...u.map((n) => n.seq), ...b.map((n) => n.seq));
    f = f.filter((n) => n.seq > c);
  };
  function h(c, n = null) {
    const d = c(l);
    if (d === l) return l;
    const j = o();
    return n && n === s && j - i < r || (u.push({ doc: l, seq: y }), u.length > t && u.shift()), b = [], m(), s = n, i = j, l = d, k(), l;
  }
  const I = (c, n) => (c.length && (n.push({ doc: l, seq: y }), l = S(c.pop()), s = null, k()), l);
  return {
    get document() {
      return l;
    },
    /** The selected section's id, or null: also once that section is gone (removed, or undone away). */
    get selected() {
      return g(l, p) < 0 ? null : p;
    },
    /** Select the section `id` (null for none). An id that isn't in the email changes nothing. Never an undo step. */
    select(c) {
      const n = c ?? null;
      n === this.selected || n !== null && g(l, n) < 0 || (p = n, k());
    },
    get canUndo() {
      return u.length > 0;
    },
    get canRedo() {
      return b.length > 0;
    },
    apply: h,
    /** A new section for `component`, at `index` (the end when there's none): its id. */
    insert(c, n = null, d = _()) {
      return h((j) => X(j, R(c, d), n)), d;
    },
    move: (c, n) => h((d) => Z(d, c, n)),
    moveTo: (c, n) => h((d) => T(d, c, n)),
    /** A copy of the section `id` just after it: the copy's id. */
    duplicate(c, n = _()) {
      return h((d) => G(d, c, n)), n;
    },
    remove: (c) => h((n) => U(n, c)),
    setFields: (c, n, d = `fields:${c}`) => h((j) => H(j, c, n), d),
    setMeta: (c, n = "meta") => h((d) => Q(d, c), n),
    undo: () => I(u, b),
    redo: () => I(b, u),
    /** A teammate's edit (documentOps, edsDocumentOps.mjs) made where you are: not an undo step of yours, and kept when
     * you undo or redo your own. Listeners hear it with { remote: true }. */
    receive(c) {
      if (!Array.isArray(c) || !c.length) return l;
      const n = C(l, c).document;
      return y += 1, f.push({ seq: y, ops: c }), m(), l = n, k({ remote: !0 }), l;
    },
    /** The email as it is now somewhere else (opened again after a drop): undo starts over from here. */
    reset(c) {
      return l = w(c) || { subject: "", preheader: "", blocks: [] }, u = [], b = [], f = [], s = null, k({ remote: !0 }), l;
    },
    /** listener(document, { remote }) after every change: remote for a teammate's edit (receive, reset). */
    subscribe(c) {
      return a.add(c), () => a.delete(c);
    }
  };
}
export {
  C as a,
  se as b,
  ne as c,
  te as d,
  G as e,
  T as f,
  _ as g,
  Q as h,
  X as i,
  Z as m,
  R as n,
  U as r,
  H as s
};
