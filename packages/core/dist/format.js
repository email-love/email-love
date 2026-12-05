import { v as f, s as p } from "./chunks/render-CVZ6HuWX.js";
import { componentProblems as l, TEMPLATE_START as k } from "./components.js";
import { CATEGORIES as T, FIELD_TYPES as g, addComponents as j } from "./components.js";
const s = (t) => !!t && typeof t == "object" && !Array.isArray(t), h = (t) => typeof t == "string" && t.trim() !== "";
async function u(t) {
  const r = [], n = (m, e) => r.push({ component: m, message: e }), { tokens: c, components: i } = s(t) ? t : {};
  s(c) || n(null, "tokens must be an object"), Array.isArray(i) || n(null, "components must be a list");
  const a = /* @__PURE__ */ new Set();
  for (const [m, e] of (Array.isArray(i) ? i : []).entries()) {
    if (!s(e) || !h(e.key)) {
      n(null, `components[${m}] needs a key`);
      continue;
    }
    a.has(e.key) && n(e.key, "this key is there twice"), a.add(e.key);
    const y = l(e).filter((o) => o !== k);
    if (y.forEach((o) => n(e.key, o)), !(y.length || !s(c)))
      try {
        (await f(e, c, { mjml2html: p })).issues.forEach((o) => n(e.key, o));
      } catch (o) {
        n(e.key, `Its template can't be rendered: ${o?.message || o}`);
      }
  }
  return { ok: r.length === 0, problems: r };
}
export {
  T as CATEGORIES,
  g as FIELD_TYPES,
  j as addComponents,
  u as checkDesignSystem,
  l as componentProblems
};
