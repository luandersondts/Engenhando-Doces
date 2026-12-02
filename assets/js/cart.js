import { STORE } from './config.js';
import { findProduct, priceFor } from './catalog.js';
import { round2, storage } from './utils.js';

/**
 * Carrinho com persistência local. Os preços nunca são confiados ao que está
 * salvo: ao carregar, cada item é recalculado a partir do catálogo, e itens que
 * não existem mais são descartados.
 */

const MAX_QTY = 999;
const listeners = new Set();
let items = load();

function lineKey(productId, options) {
  const o = options || {};
  return [productId, o.size, o.massa, (o.fillings || []).join('+'), o.flavor, o.docinho, o.notes]
    .map((v) => v ?? '').join('|');
}

function hydrate(raw) {
  const product = findProduct(raw?.productId);
  if (!product) return null;
  const options = raw.options || {};
  const { price } = priceFor(product, options);
  if (!(price > 0)) return null;
  const minQty = product.minQty || 1;
  const qty = clampQty(Number(raw.qty), minQty);
  return {
    key: lineKey(product.id, options),
    productId: product.id,
    options,
    unitPrice: price,
    qty,
    minQty,
  };
}

function clampQty(qty, min) {
  if (!Number.isFinite(qty)) return min;
  return Math.min(MAX_QTY, Math.max(min, Math.round(qty)));
}

function load() {
  const saved = storage.get(STORE.storageKey, []);
  return Array.isArray(saved) ? saved.map(hydrate).filter(Boolean) : [];
}

function commit() {
  storage.set(STORE.storageKey, items.map(({ productId, options, qty }) => ({ productId, options, qty })));
  listeners.forEach((fn) => fn(getState()));
}

export function getState() {
  const subtotal = round2(items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0));
  const count = items.reduce((sum, i) => sum + i.qty, 0);
  return { items: items.map((i) => ({ ...i, product: findProduct(i.productId) })), subtotal, count };
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Adiciona um item (ou soma à linha idêntica). Retorna a linha resultante. */
export function addItem(productId, options = {}, qty = 1) {
  const line = hydrate({ productId, options, qty });
  if (!line) throw new Error('Item inválido.');
  const existing = items.find((i) => i.key === line.key);
  if (existing) existing.qty = clampQty(existing.qty + line.qty, existing.minQty);
  else items.push(line);
  commit();
  return existing || line;
}

export function setQty(key, qty) {
  const line = items.find((i) => i.key === key);
  if (!line) return;
  if (qty < line.minQty) {
    removeItem(key);
    return;
  }
  line.qty = clampQty(qty, line.minQty);
  commit();
}

export function removeItem(key) {
  items = items.filter((i) => i.key !== key);
  commit();
}

export function clearCart() {
  items = [];
  commit();
}

/** Quantidade atual de um item simples (sem opções), usada nas listas. */
export function qtyOf(productId, options = {}) {
  return items.find((i) => i.key === lineKey(productId, options))?.qty || 0;
}

export function keyFor(productId, options = {}) {
  return lineKey(productId, options);
}

// Mantém abas diferentes sincronizadas.
window.addEventListener('storage', (e) => {
  if (e.key === STORE.storageKey) {
    items = load();
    listeners.forEach((fn) => fn(getState()));
  }
});
