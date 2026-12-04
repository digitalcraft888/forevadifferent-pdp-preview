// Small shared helpers (no dependencies).
export const $ = (sel, ctx = document) => ctx.querySelector(sel);
export const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
export const tpl = (str, map) => String(str).replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => (map[k] ?? ''));
export const data = JSON.parse(document.getElementById('fd-data').textContent);
export const { lang, t, config } = data;
const nf = new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-IE', { style: 'currency', currency: config.currency });
export const money = (cents) => nf.format(cents / 100).replace(/\u00a0/g, '');
export const el = (tag, attrs = {}, html = '') => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (html) n.innerHTML = html;
  return n;
};
/** GA4-style dataLayer events. Does nothing until a tag manager defines window.dataLayer. */
export function track(event, payload = {}) {
  (window.dataLayer = window.dataLayer || []).push({ event, ...payload });
}
