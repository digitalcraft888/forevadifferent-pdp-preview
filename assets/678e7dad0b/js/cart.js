// Cart: persistent (localStorage), stock-aware, bundle discount, free-shipping progress, checkout URL.
import { data, config, track } from './util.js';

const KEY = 'fd.cart.v1';
const { product } = data;

// Catalogue of everything that can be in the cart, keyed by SKU.
const catalog = {};
for (const v of product.variants) catalog[v.sku] = { sku: v.sku, kind: 'main', title: product.title, size: v.size, price: v.price, stock: v.stock, image: product.images[0], variantId: v.shopifyVariantId };
for (const b of product.bundle) catalog[b.sku] = { sku: b.sku, kind: 'bundle', title: b.title, size: '', price: b.price, stock: b.stock, image: b, variantId: b.shopifyVariantId };

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};
let memory = null; // fallback when storage is blocked (private mode)
const write = (items) => {
  try { localStorage.setItem(KEY, JSON.stringify(items)); memory = null; } catch { memory = items; }
};

class Cart extends EventTarget {
  constructor() {
    super();
    this.items = this.#sanitize(read());
    addEventListener('storage', (e) => { if (e.key === KEY) { this.items = this.#sanitize(read()); this.#emit('sync'); } });
  }
  #sanitize(items) {
    return (items || []).filter((i) => catalog[i.sku] && i.qty > 0).map((i) => ({ sku: i.sku, qty: Math.min(i.qty, Math.max(catalog[i.sku].stock, 0)) })).filter((i) => i.qty > 0);
  }
  #emit(reason, detail = {}) { this.dispatchEvent(new CustomEvent('change', { detail: { reason, ...detail } })); }
  #save(reason, detail) { write(this.items); this.#emit(reason, detail); }

  get count() { return this.items.reduce((n, i) => n + i.qty, 0); }
  get lines() { return this.items.map((i) => ({ ...catalog[i.sku], qty: i.qty })); }
  info(sku) { return catalog[sku]; }

  /** Adds items; returns { added, capped } where capped lists SKUs limited by stock. */
  add(skus) {
    const capped = [];
    for (const sku of [].concat(skus)) {
      const c = catalog[sku]; if (!c || c.stock <= 0) continue;
      const line = this.items.find((i) => i.sku === sku);
      if (line) { if (line.qty < c.stock) line.qty += 1; else capped.push(sku); } else this.items.push({ sku, qty: 1 });
    }
    this.#save('add', { skus: [].concat(skus), capped });
    for (const sku of [].concat(skus)) track('add_to_cart', { currency: config.currency, value: catalog[sku].price / 100, items: [{ item_id: sku, item_name: catalog[sku].title, price: catalog[sku].price / 100, quantity: 1 }] });
    return { capped };
  }
  setQty(sku, qty) {
    const c = catalog[sku]; if (!c) return;
    const q = Math.max(0, Math.min(qty, c.stock));
    this.items = q ? this.items.map((i) => (i.sku === sku ? { ...i, qty: q } : i)) : this.items.filter((i) => i.sku !== sku);
    this.#save('update');
  }
  remove(sku) { this.setQty(sku, 0); }
  clear() { this.items = []; this.#save('clear'); }

  /** Totals incl. bundle discount (main product + at least one bundle item => X% off those lines). */
  totals() {
    const lines = this.lines;
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const hasMain = lines.some((l) => l.kind === 'main'), hasBundle = lines.some((l) => l.kind === 'bundle');
    const discount = hasMain && hasBundle ? Math.round(subtotal * config.bundleDiscountPercent / 100) : 0;
    const total = subtotal - discount;
    const remaining = Math.max(0, config.freeShippingFrom - total);
    return { subtotal, discount, total, remaining, progress: Math.min(100, Math.round(total / config.freeShippingFrom * 100)) };
  }
  /** Shopify cart permalink once variant IDs and domain are configured; otherwise null. */
  checkoutUrl() {
    if (!config.shopifyDomain || this.lines.some((l) => !l.variantId)) return null;
    return `https://${config.shopifyDomain}/cart/${this.lines.map((l) => `${l.variantId}:${l.qty}`).join(',')}`;
  }
}
export const cart = new Cart();
export { catalog };
