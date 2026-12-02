import { findProduct, priceFor, NO_TOPPING } from '../catalog.js';
import { addItem } from '../cart.js';
import { brl, escapeHtml, $, $$ } from '../utils.js';
import { stepperHtml } from './stepper.js';
import { toast } from './toast.js';

let dialog;
let body;
let product;
let state;
let returnFocus;
let onAddedCb = () => {};

export function initProductModal({ onAdded }) {
  dialog = $('[data-product-modal]');
  body = $('[data-product-body]');
  onAddedCb = onAdded;

  dialog.addEventListener('close', () => {
    clearProductHash();
    document.body.classList.remove('no-scroll');
    returnFocus?.focus?.();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close(); // clique no fundo
  });
  body.addEventListener('click', onClick);
  body.addEventListener('change', onChange);
  body.addEventListener('submit', onSubmit);
}

export function openProduct(id, trigger) {
  const p = findProduct(id);
  if (!p) return false;
  product = p;
  returnFocus = trigger || document.activeElement;
  state = {
    size: p.sizes?.length === 1 ? p.sizes[0].id : null,
    massa: null,
    fillings: [],
    docinho: null,
    notes: '',
    qty: 1,
  };
  body.innerHTML = template();
  updateSummary();
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('no-scroll');
  body.scrollTop = 0;
  $('.modal-scroll', body)?.scrollTo(0, 0);
  const url = new URL(location.href);
  url.hash = `produto/${p.id}`;
  history.replaceState(history.state, '', url);
  return true;
}

function clearProductHash() {
  if (location.hash.startsWith('#produto/')) {
    history.replaceState(history.state, '', location.pathname + location.search + '#cardapio');
  }
}

/* ---------- Template ---------- */

function template() {
  const p = product;
  return `
    <form class="pm" novalidate>
      <button type="button" class="icon-btn modal-close" data-close aria-label="Fechar">
        <svg class="icon" aria-hidden="true"><use href="#i-close"/></svg>
      </button>
      <div class="pm-media">
        <img class="pm-media-bg" src="assets/img/${p.image}-sm.webp" alt="" aria-hidden="true">
        <img class="pm-media-fg" src="assets/img/${p.image}.webp" alt="${escapeHtml(p.name)}" width="900" height="1125">
      </div>
      <div class="pm-content">
        <div class="modal-scroll">
          <header class="pm-head">
            <p class="eyebrow">${p.kind === 'unit' ? 'Degustação' : 'Monte do seu jeito'}</p>
            <h2 id="pm-title">${escapeHtml(p.name)}</h2>
            <p>${escapeHtml(p.description)}</p>
          </header>
          ${sizesHtml()}
          ${massasHtml()}
          ${fillingsHtml()}
          ${docinhosHtml()}
          <label class="field">
            <span>${escapeHtml(p.askNotes || 'Observações')} <small>${p.askNotes ? '' : '(opcional)'}</small></span>
            <textarea name="notes" rows="2" maxlength="240" placeholder="${p.askNotes ? 'Conte para a gente…' : 'Alguma preferência?'}"></textarea>
          </label>
        </div>
        <footer class="pm-foot">
          <div class="pm-qty">
            <span class="pm-qty-label">${p.unitLabel === 'fatia' ? 'Fatias' : 'Quantidade'}</span>
            <div data-pm-stepper>${stepperHtml({ qty: 1, label: 'quantidade' })}</div>
          </div>
          <div class="pm-total">
            <span class="pm-price" data-pm-price aria-live="polite"></span>
            <button type="submit" class="btn btn-primary">
              <svg class="icon" aria-hidden="true"><use href="#i-bag"/></svg> Adicionar
            </button>
          </div>
          <p class="form-error" data-pm-error role="alert" hidden></p>
        </footer>
      </div>
    </form>`;
}

function sizesHtml() {
  const p = product;
  if (!p.sizes || p.sizes.length < 2) {
    if (p.sizes?.length === 1 && p.kind === 'cake') {
      const pr = p.sizes[0].prices;
      return `<p class="pm-hint">Tradicional ${brl(pr.trad)} · Especial ${brl(pr.esp)}${p.unitLabel ? ` por ${p.unitLabel}` : ''}</p>`;
    }
    return '';
  }
  return `
    <fieldset class="opt-group" data-group="size">
      <legend>Tamanho <span class="req">obrigatório</span></legend>
      <div class="size-grid">
        ${p.sizes.map((s) => `
          <label class="size-opt">
            <input type="radio" name="size" value="${escapeHtml(s.id)}">
            <span class="size-card">
              <strong>${escapeHtml(s.id)}</strong>
              <span>${escapeHtml(s.detail)}</span>
              <em>${sizePriceLabel(s)}</em>
            </span>
          </label>`).join('')}
      </div>
    </fieldset>`;
}

function sizePriceLabel(s) {
  if (s.price != null) return brl(s.price);
  const vals = Object.values(s.prices);
  return `${brl(Math.min(...vals))} – ${brl(Math.max(...vals))}`;
}

function massasHtml() {
  const p = product;
  if (!p.massas) return '';
  return `
    <fieldset class="opt-group" data-group="massa">
      <legend>Massa <span class="req">obrigatório</span></legend>
      <div class="chips">
        ${p.massas.map((m) => chip('radio', 'massa', m.name, m.premium ? '+10%' : '')).join('')}
      </div>
    </fieldset>`;
}

function fillingsHtml() {
  const p = product;
  if (!p.fillings) return '';
  const f = p.fillings;
  const type = f.count > 1 ? 'checkbox' : 'radio';
  const label = f.count > 1 ? `${f.label}s` : f.label;
  const help = f.count > 1 ? `Escolha até ${f.count}` : 'Escolha 1';
  return `
    <fieldset class="opt-group" data-group="fillings">
      <legend>${escapeHtml(label)} <span class="req">${help}</span>
        <span class="counter" data-fill-counter>${f.count > 1 ? `0/${f.count}` : ''}</span></legend>
      ${f.allowNone ? `<div class="chips">${chip(type, 'fillings', NO_TOPPING, '')}</div>` : ''}
      <p class="chips-title">Tradicionais</p>
      <div class="chips">${f.trad.map((n) => chip(type, 'fillings', n, '')).join('')}</div>
      <p class="chips-title">Especiais</p>
      <div class="chips">${f.esp.map((n) => chip(type, 'fillings', n, 'especial')).join('')}</div>
    </fieldset>`;
}

function docinhosHtml() {
  const p = product;
  if (!p.docinhos) return '';
  return `
    <fieldset class="opt-group" data-group="docinho">
      <legend>Sabor dos docinhos <span class="req">obrigatório</span></legend>
      <div class="chips">${p.docinhos.map((d) => chip('radio', 'docinho', d, '')).join('')}</div>
    </fieldset>`;
}

function chip(type, name, value, tag) {
  return `
    <label class="chip">
      <input type="${type}" name="${name}" value="${escapeHtml(value)}">
      <span>${escapeHtml(value)}${tag ? ` <small>${escapeHtml(tag)}</small>` : ''}</span>
    </label>`;
}

/* ---------- Estado e eventos ---------- */

function readForm() {
  const form = $('form', body);
  state.size = form.querySelector('input[name="size"]:checked')?.value || (product.sizes?.length === 1 ? product.sizes[0].id : null);
  state.massa = form.querySelector('input[name="massa"]:checked')?.value || null;
  state.fillings = $$('input[name="fillings"]:checked', form).map((i) => i.value);
  state.docinho = form.querySelector('input[name="docinho"]:checked')?.value || null;
  state.notes = form.notes.value.trim();
}

function options() {
  const o = {};
  if (product.sizes) o.size = state.size;
  if (product.massas) o.massa = state.massa;
  if (product.fillings) o.fillings = state.fillings;
  if (product.docinhos) o.docinho = state.docinho;
  if (state.notes) o.notes = state.notes;
  return o;
}

function onChange(e) {
  const input = e.target;
  if (input.name === 'fillings' && input.type === 'checkbox') enforceFillingRules(input);
  if (input.matches('[data-qty-input]')) {
    const v = parseInt(input.value, 10);
    setQty(Number.isNaN(v) ? 1 : v);
    return;
  }
  readForm();
  clearGroupError(input.closest('[data-group]'));
  updateSummary();
}

function enforceFillingRules(input) {
  const form = $('form', body);
  const max = product.fillings.count;
  const boxes = $$('input[name="fillings"]', form);
  // "Sem cobertura" é exclusivo.
  if (input.value === NO_TOPPING && input.checked) {
    boxes.forEach((b) => { if (b !== input) b.checked = false; });
  } else if (input.checked) {
    const none = boxes.find((b) => b.value === NO_TOPPING);
    if (none) none.checked = false;
  }
  const checked = boxes.filter((b) => b.checked);
  if (checked.length > max) {
    input.checked = false;
    toast(`Você pode escolher até ${max} ${product.fillings.label.toLowerCase()}s.`, { type: 'info' });
  }
}

function onClick(e) {
  if (e.target.closest('[data-close]')) {
    dialog.close();
    return;
  }
  const step = e.target.closest('[data-step]');
  if (step) setQty(state.qty + Number(step.dataset.step));
}

function setQty(qty) {
  const focused = document.activeElement?.dataset?.step;
  state.qty = Math.min(999, Math.max(1, qty));
  $('[data-pm-stepper]', body).innerHTML = stepperHtml({ qty: state.qty, label: 'quantidade' });
  if (focused) {
    const btn = $(`[data-pm-stepper] [data-step="${focused}"]`, body);
    (btn && !btn.disabled ? btn : $('[data-pm-stepper] [data-step="1"]', body)).focus();
  }
  updateSummary();
}

function updateSummary() {
  readForm();
  const priceEl = $('[data-pm-price]', body);
  const counter = $('[data-fill-counter]', body);
  if (counter && product.fillings?.count > 1) counter.textContent = `${state.fillings.length}/${product.fillings.count}`;

  if (product.kind === 'unit') {
    priceEl.innerHTML = `<small>Total</small> ${brl(product.price * state.qty)}`;
    return;
  }
  if (!state.size) {
    priceEl.innerHTML = '<small>Escolha o tamanho</small>';
    return;
  }
  const fillingsForPrice = state.fillings.length ? state.fillings : [];
  const { price, tier } = priceFor(product, { ...options(), fillings: fillingsForPrice });
  const tierLabel = { none: 'sem cobertura', trad: 'tradicional', esp: 'especial' }[tier] || '';
  const massa = product.massas?.find((m) => m.name === state.massa);
  const extra = massa?.premium ? ' · massa +10%' : '';
  priceEl.innerHTML = `<small>${state.fillings.length ? tierLabel : 'a partir de'}${extra}</small> ${brl(price * state.qty)}`;
}

function validate() {
  const errors = [];
  const mark = (group, msg) => {
    const el = $(`[data-group="${group}"]`, body);
    el?.classList.add('has-error');
    errors.push({ el, msg });
  };
  if (product.sizes?.length > 1 && !state.size) mark('size', 'Escolha o tamanho.');
  if (product.massas && !state.massa) mark('massa', 'Escolha a massa.');
  if (product.fillings && !state.fillings.length) mark('fillings', `Escolha ${product.fillings.count > 1 ? 'ao menos 1' : '1'} ${product.fillings.label.toLowerCase()}.`);
  if (product.docinhos && !state.docinho) mark('docinho', 'Escolha o sabor dos docinhos.');
  return errors;
}

function clearGroupError(group) {
  group?.classList.remove('has-error');
  const err = $('[data-pm-error]', body);
  if (!$('.has-error', body)) err.hidden = true;
}

function onSubmit(e) {
  e.preventDefault();
  readForm();
  const errors = validate();
  const errEl = $('[data-pm-error]', body);
  if (errors.length) {
    errEl.textContent = errors.map((x) => x.msg).join(' ');
    errEl.hidden = false;
    errors[0].el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    errors[0].el?.querySelector('input')?.focus({ preventScroll: true });
    return;
  }
  try {
    addItem(product.id, options(), state.qty);
  } catch {
    errEl.textContent = 'Não foi possível adicionar este item. Revise as opções.';
    errEl.hidden = false;
    return;
  }
  const name = product.name;
  dialog.close();
  onAddedCb(name);
}
