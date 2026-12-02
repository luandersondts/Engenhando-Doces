import { CATEGORIES, PRODUCTS, isFeatured, startingPrice, findProduct } from '../catalog.js';
import { addItem, setQty, qtyOf, keyFor, subscribe } from '../cart.js';
import { brl, escapeHtml, normalize, debounce, $, $$ } from '../utils.js';
import { displayName } from '../order.js';
import { stepperHtml } from './stepper.js';
import { toast } from './toast.js';

/** Fotos de destaque para cada grupo de itens por unidade. */
const GROUP_IMAGES = {
  'Brigadeiros clássicos': 'brigadeiros',
  'Brigadeiros especiais': 'especiais',
  'Brigadeiros premium': 'lembrancinhas',
  'Bombons e doces finos': 'doces-finos',
  Trufas: 'trufas',
  Lembrancinhas: 'kit-festa',
  Salgados: 'paozinho',
  Doces: 'paozinho',
};

let current = CATEGORIES[0].id;
let query = '';
let openProduct = () => {};
let openCart = () => {};

const els = {};

export function initMenu({ onOpenProduct, onOpenCart }) {
  openProduct = onOpenProduct;
  openCart = onOpenCart;
  els.tabs = $('[data-tabs]');
  els.panel = $('[data-panel]');
  els.blurb = $('[data-blurb]');
  els.search = $('[data-search]');

  const fromUrl = new URLSearchParams(location.search).get('categoria');
  if (CATEGORIES.some((c) => c.id === fromUrl)) current = fromUrl;

  renderTabs();
  render();

  els.tabs.addEventListener('click', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) selectCategory(tab.dataset.category);
  });
  els.tabs.addEventListener('keydown', onTabKeydown);

  els.search.addEventListener('input', debounce(() => {
    query = els.search.value;
    render();
  }, 180));

  els.panel.addEventListener('click', onPanelClick);
  els.panel.addEventListener('change', onPanelChange);
  els.panel.addEventListener('input', onPanelInput);

  subscribe(refreshRowControls);
}

export function selectCategory(id, { focus = false } = {}) {
  if (!CATEGORIES.some((c) => c.id === id)) return;
  current = id;
  if (query) {
    query = '';
    els.search.value = '';
  }
  const url = new URL(location.href);
  url.searchParams.set('categoria', id);
  history.replaceState(history.state, '', url);
  renderTabs();
  render();
  if (focus) els.tabs.querySelector(`[data-category="${id}"]`)?.focus();
}

/* ---------- Renderização ---------- */

function renderTabs() {
  els.tabs.innerHTML = CATEGORIES.map((c) => `
    <button type="button" role="tab" id="tab-${c.id}" data-category="${c.id}"
      aria-selected="${c.id === current && !query}" aria-controls="menu-panel"
      tabindex="${c.id === current ? 0 : -1}">${escapeHtml(c.name)}</button>
  `).join('');
}

function render() {
  const q = normalize(query);
  if (q) {
    renderSearch(q);
    return;
  }
  const cat = CATEGORIES.find((c) => c.id === current);
  els.panel.setAttribute('aria-labelledby', `tab-${cat.id}`);
  els.blurb.textContent = cat.blurb;
  const products = PRODUCTS.filter((p) => p.category === cat.id);
  els.panel.innerHTML = [
    cat.id === 'doces' ? calculatorHtml() : '',
    cardsHtml(products.filter(isFeatured)),
    groupsHtml(products.filter((p) => !isFeatured(p))),
  ].join('');
  renderTabs();
}

function renderSearch(q) {
  const terms = q.split(/\s+/);
  const matches = PRODUCTS.filter((p) => {
    const hay = normalize([p.name, p.group, p.short, p.description, CATEGORIES.find((c) => c.id === p.category)?.name].join(' '));
    return terms.every((t) => hay.includes(t));
  });
  els.panel.removeAttribute('aria-labelledby');
  els.panel.setAttribute('aria-label', 'Resultados da busca');
  els.blurb.textContent = matches.length
    ? `${matches.length} ${matches.length === 1 ? 'resultado' : 'resultados'} para “${query.trim()}”.`
    : '';
  renderTabs();

  if (!matches.length) {
    els.panel.innerHTML = `
      <div class="empty">
        <p>Não encontramos “${escapeHtml(query.trim())}” no cardápio.</p>
        <button type="button" class="btn btn-ghost btn-sm" data-clear-search>Limpar busca</button>
      </div>`;
    return;
  }
  els.panel.innerHTML = CATEGORIES.map((c) => {
    const inCat = matches.filter((p) => p.category === c.id);
    if (!inCat.length) return '';
    return `<section class="search-group"><h3 class="search-group-title">${escapeHtml(c.name)}</h3>
      ${cardsHtml(inCat.filter(isFeatured))}${groupsHtml(inCat.filter((p) => !isFeatured(p)), { compact: true })}
    </section>`;
  }).join('');
}

function cardsHtml(products) {
  if (!products.length) return '';
  return `<ul class="product-grid">${products.map((p) => `
    <li class="product-card">
      <button type="button" class="product-card-btn" data-open-product="${p.id}"
        aria-label="${escapeHtml(p.name)}, a partir de ${brl(startingPrice(p))}. Personalizar">
        <span class="product-media">
          <img src="assets/img/${p.image}-sm.webp" alt="" loading="lazy" width="480" height="600"
            style="object-position:${p.focal || '50% 50%'}">
        </span>
        <span class="product-info">
          <span class="product-name">${escapeHtml(p.name)}</span>
          <span class="product-short">${escapeHtml(p.short || p.description || '')}</span>
          <span class="product-foot">
            <span class="product-price"><small>${p.kind === 'unit' ? '' : 'a partir de'}</small> ${brl(startingPrice(p))}</span>
            <span class="product-cta">${p.kind === 'unit' ? 'Escolher' : 'Montar'} <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></span>
          </span>
        </span>
      </button>
    </li>`).join('')}</ul>`;
}

function groupsHtml(products, { compact = false } = {}) {
  if (!products.length) return '';
  const groups = [...new Set(products.map((p) => p.group))];
  return `<div class="unit-groups">${groups.map((g) => {
    const items = products.filter((p) => p.group === g);
    const img = GROUP_IMAGES[g];
    const min = items[0].minQty;
    const prices = [...new Set(items.map((p) => p.price))];
    const priceTag = prices.length === 1 ? `<span class="group-price">${brl(prices[0])} / un.</span>` : '';
    return `
      <section class="unit-group ${compact ? 'unit-group--compact' : ''}">
        ${!compact && img ? `<div class="unit-group-media"><img src="assets/img/${img}-sm.webp" alt="" loading="lazy" width="480" height="600"></div>` : ''}
        <div class="unit-group-body">
          <header class="unit-group-head">
            ${!compact && img ? `<img class="unit-group-thumb" src="assets/img/${img}-sm.webp" alt="" loading="lazy" width="56" height="56">` : ''}
            <h3>${escapeHtml(groupTitle(items[0]))}</h3>
            ${priceTag}
          </header>
          ${min ? `<p class="unit-note">Pedido mínimo de ${min} unidades por sabor.</p>` : ''}
          <ul class="unit-list">${items.map(rowHtml).join('')}</ul>
        </div>
      </section>`;
  }).join('')}</div>`;
}

function groupTitle(p) {
  return p.category === 'paozinho' ? `Pãozinho ${p.group.toLowerCase()}` : p.group;
}

function rowHtml(p) {
  return `
    <li class="unit-row" data-row="${p.id}">
      <span class="unit-name">${escapeHtml(p.name)}${p.flavors ? `<small>Sabores: ${escapeHtml(p.flavors.join(', '))}</small>` : ''}</span>
      <span class="unit-price">${brl(p.price)}</span>
      <span class="unit-control" data-control>${controlHtml(p)}</span>
    </li>`;
}

function controlHtml(p) {
  if (p.flavors) {
    return `
      <span class="flavor-add">
        <label class="sr-only" for="fl-${p.id}">Sabor de ${escapeHtml(p.name)}</label>
        <select id="fl-${p.id}" data-flavor>
          ${p.flavors.map((f) => `<option>${escapeHtml(f)}</option>`).join('')}
        </select>
        <button type="button" class="btn btn-outline btn-sm" data-add="${p.id}" aria-label="Adicionar ${escapeHtml(p.name)}">
          <svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg> Adicionar
        </button>
      </span>`;
  }
  const qty = qtyOf(p.id);
  if (!qty) {
    return `<button type="button" class="btn btn-outline btn-sm" data-add="${p.id}" aria-label="Adicionar ${escapeHtml(displayName(p))}">
      <svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg> ${p.minQty ? `Adicionar ${p.minQty}` : 'Adicionar'}
    </button>`;
  }
  return stepperHtml({ qty, min: p.minQty || 1, label: displayName(p), removeAtMin: true });
}

function calculatorHtml() {
  return `
    <form class="calc" data-calc novalidate>
      <div class="calc-copy">
        <h3>Quantos doces encomendar?</h3>
        <p>Com bolo, 5 a 6 doces por pessoa bastam. Se forem a única sobremesa, calcule de 6 a 10.</p>
      </div>
      <div class="calc-fields">
        <label class="field">
          <span>Convidados</span>
          <input type="number" min="1" max="2000" inputmode="numeric" value="30" data-calc-guests>
        </label>
        <fieldset class="field">
          <legend>Vai ter bolo?</legend>
          <div class="segmented">
            <label><input type="radio" name="calc-cake" value="sim" checked><span>Sim</span></label>
            <label><input type="radio" name="calc-cake" value="nao"><span>Não</span></label>
          </div>
        </fieldset>
        <label class="field field-check">
          <input type="checkbox" data-calc-kids> <span>Maioria crianças</span>
        </label>
      </div>
      <output class="calc-result" data-calc-result aria-live="polite">${calcResult(30, true, false)}</output>
    </form>`;
}

function calcResult(guests, withCake, kids) {
  const n = Math.max(0, Math.round(Number(guests) || 0));
  if (!n) return 'Informe o número de convidados.';
  let [lo, hi] = withCake ? [5, 6] : [6, 10];
  if (kids) { lo = Math.max(3, lo - 2); hi = Math.max(lo, hi - 2); }
  const fmt = (v) => v.toLocaleString('pt-BR');
  return `Sugestão: <strong>${fmt(n * lo)} a ${fmt(n * hi)} doces</strong>. Arredonde para cima, é melhor sobrar um pouquinho.`;
}

function updateCalc() {
  const form = $('[data-calc]', els.panel);
  if (!form) return;
  const guests = $('[data-calc-guests]', form).value;
  const withCake = form.querySelector('input[name="calc-cake"]:checked')?.value === 'sim';
  const kids = $('[data-calc-kids]', form).checked;
  $('[data-calc-result]', form).innerHTML = calcResult(guests, withCake, kids);
}

/* ---------- Eventos ---------- */

function onTabKeydown(e) {
  const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
  if (!keys.includes(e.key)) return;
  e.preventDefault();
  const ids = CATEGORIES.map((c) => c.id);
  let i = ids.indexOf(current);
  if (e.key === 'ArrowLeft') i = (i - 1 + ids.length) % ids.length;
  if (e.key === 'ArrowRight') i = (i + 1) % ids.length;
  if (e.key === 'Home') i = 0;
  if (e.key === 'End') i = ids.length - 1;
  selectCategory(ids[i], { focus: true });
}

function onPanelClick(e) {
  const open = e.target.closest('[data-open-product]');
  if (open) {
    openProduct(open.dataset.openProduct, open);
    return;
  }
  if (e.target.closest('[data-clear-search]')) {
    query = '';
    els.search.value = '';
    render();
    els.search.focus();
    return;
  }
  const add = e.target.closest('[data-add]');
  if (add) {
    const p = findProduct(add.dataset.add);
    const options = p.flavors ? { flavor: add.closest('.flavor-add').querySelector('[data-flavor]').value } : {};
    addItem(p.id, options, p.minQty || 1);
    const what = options.flavor ? `${p.name} (${options.flavor})` : displayName(p);
    toast(`${what} adicionado à sacola.`, { action: { label: 'Ver sacola', onClick: openCart } });
    return;
  }
  const step = e.target.closest('[data-step]');
  if (step) {
    const row = step.closest('[data-row]');
    const p = findProduct(row.dataset.row);
    const qty = qtyOf(p.id);
    setQty(keyFor(p.id), qty + Number(step.dataset.step));
  }
}

function onPanelChange(e) {
  const input = e.target.closest('[data-qty-input]');
  if (input) {
    const row = input.closest('[data-row]');
    const p = findProduct(row.dataset.row);
    const value = parseInt(input.value, 10);
    if (Number.isNaN(value)) {
      input.value = qtyOf(p.id);
      return;
    }
    if (p.minQty && value > 0 && value < p.minQty) {
      toast(`Pedido mínimo de ${p.minQty} unidades por sabor.`, { type: 'info' });
      setQty(keyFor(p.id), p.minQty);
      return;
    }
    setQty(keyFor(p.id), value);
    return;
  }
  if (e.target.closest('[data-calc]')) updateCalc();
}

function onPanelInput(e) {
  if (e.target.matches('[data-calc-guests]')) updateCalc();
}

/** Atualiza só os controles das linhas, mantendo o foco do teclado. */
function refreshRowControls() {
  const active = document.activeElement;
  const activeRow = active?.closest?.('[data-row]');
  const focusSel = active?.matches?.('[data-step="1"]') ? '[data-step="1"]'
    : active?.matches?.('[data-step="-1"]') ? '[data-step="-1"]'
      : active?.matches?.('[data-qty-input]') ? '[data-qty-input]'
        : active?.matches?.('[data-add]') ? '[data-step="1"]' : null;

  $$('[data-row]', els.panel).forEach((row) => {
    const p = findProduct(row.dataset.row);
    if (p.flavors) return;
    const control = $('[data-control]', row);
    const html = controlHtml(p);
    if (control.dataset.html === html) return;
    control.innerHTML = html;
    control.dataset.html = html;
  });

  if (activeRow && focusSel && !activeRow.contains(document.activeElement)) {
    const target = $(focusSel, activeRow) || $('[data-add], [data-step]', activeRow);
    target?.focus();
  }
}
