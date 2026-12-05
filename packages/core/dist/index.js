import { r as t, s as c } from "./chunks/render-CVZ6HuWX.js";
import { createDesignSystem as m } from "./design-system.js";
import { c as n } from "./chunks/preview-D6LJinWc.js";
import { D as B, r as d } from "./chunks/preview-D6LJinWc.js";
import { a as D, c as x, b as E, d as h, e as w, i as O, m as j, f as y, n as M, g as b, r as g, s as F, h as I } from "./chunks/editing-rQVjsV66.js";
async function f(e, o, { mode: r = "export", ...a } = {}) {
  const s = typeof e?.resolve == "function" ? e : m(e);
  return t(s, n(o), { mjml2html: c, mode: r, ...a });
}
export {
  B as DocumentError,
  D as applyDocumentOps,
  n as cleanDocument,
  x as cleanLiveOps,
  m as createDesignSystem,
  E as createEditor,
  h as documentOps,
  w as duplicateBlock,
  O as insertBlock,
  j as moveBlock,
  y as moveBlockTo,
  M as newBlock,
  b as newBlockId,
  g as removeBlock,
  f as renderEmail,
  d as renderPreview,
  F as setBlockFields,
  I as setMeta
};
