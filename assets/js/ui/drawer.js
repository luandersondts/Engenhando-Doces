import { STORE, PAYMENT_METHODS, PICKUP_METHODS, fullAddress, mapsUrl, hoursFor, hoursSummary } from '../config.js';
import { getState, subscribe, setQty, removeItem, clearCart } from '../cart.js';
import { describeOptions, displayName, computeTotals, buildMessage, whatsappUrl } from '../order.js';
import { brl, escapeHtml, $, $$, isoDate, addDays, storage } from '../utils.js';
import { stepperHtml } from './stepper.js';
import { toast } from './toast.js';

const DRAFT_KEY = 'engenhando-doces:customer:v1';
const UNIT_IMAGE = { doces: 'brigadeiros', paozinho: 'paozinho', kits: 'degustacao' };

let dialog;
let bodyEl;
let footEl;
let titleEl;
let backBtn;
let view = 'cart'; // cart | checkout | sent
let lastUrl = '';
let returnFocus;

export function initDrawer() {
  dialog = $('[data-cart-drawer]');
  bodyEl = $('[data-drawer-body]');
  footEl = $('[data-drawer-foot]');
  titleEl = $('[data-drawer-title]');
  backBtn = $('[data-checkout-back]');

  $('[data-close-drawer]').addEventListener('click', closeDrawer);
  backBtn.addEventListener('click', () => go('cart'));
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDrawer(); });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('no-scroll');
    if (view === 'sent') view = 'cart';
    returnFocus?.focus?.();
  });

  bodyEl.addEventListener('submit', onSubmit);
  bodyEl.addEventListener('click', onBodyClick);
  bodyEl.addEventListener('change', onBodyChange);
  footEl.addEventListener('click', onFootClick);

  subscribe(() => { if (dialog.open && view === 'cart') render(); });
}

export function openDrawer(target = 'cart') {
  returnFocus = document.activeElement;
  view = target === 'checkout' && getState().count ? 'checkout' : 'cart';
  render();
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('no-scroll');
}

function closeDrawer() {
  dialog.classList.add('is-closing');
  setTimeout(() => {
    dialog.classList.remove('is-closing');
    dialog.close();
  }, 220);
}

function go(next) {
  view = next;
  render();
  bodyEl.scrollTop = 0;
  const focusTarget = view === 'checkout' ? $('input[name="name"]', bodyEl) : titleEl;
  focusTarget?.focus({ preventScroll: true });
}

/* ---------- Renderização ---------- */

function render() {
  const state = getState();
  backBtn.hidden = view !== 'checkout';
  titleEl.setAttribute('tabindex', '-1');
  if (view === 'sent') return renderSent();
  if (view === 'checkout' && state.count) return renderCheckout(state);
  view = 'cart';
  renderCart(state);
}

function renderCart(state) {
  titleEl.textContent = 'Sua sacola';
  if (!state.items.length) {
    bodyEl.innerHTML = `
      <div class="drawer-empty">
        <svg class="icon icon-xl" aria-hidden="true"><use href="#i-bag"/></svg>
        <p><strong>Sua sacola está vazia.</strong></p>
        <p>Que tal começar por um bolo ou uma caixa de brigadeiros?</p>
        <a class="btn btn-primary" href="#cardapio" data-close-link>Ver cardápio</a>
      </div>`;
    footEl.innerHTML = '';
    return;
  }

  bodyEl.innerHTML = `<ul class="cart-list">${state.items.map((item) => {
    const p = item.product;
    const img = p.image || UNIT_IMAGE[p.category] || 'brigadeiros';
    const details = describeOptions(p, item.options);
    return `
      <li class="cart-item" data-key="${escapeHtml(item.key)}">
        <img src="assets/img/${img}-sm.webp" alt="" width="64" height="64" loading="lazy">
        <div class="cart-item-info">
          <p class="cart-item-name">${escapeHtml(displayName(p))}</p>
          ${details.length ? `<ul class="cart-item-opts">${details.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>` : ''}
          <p class="cart-item-unit">${brl(item.unitPrice)} cada${item.minQty > 1 ? ` · mín. ${item.minQty}` : ''}</p>
          <div class="cart-item-row">
            ${stepperHtml({ qty: item.qty, min: item.minQty, label: displayName(p), removeAtMin: true })}
            <strong class="cart-item-total">${brl(item.unitPrice * item.qty)}</strong>
          </div>
        </div>
        <button type="button" class="icon-btn icon-btn-sm" data-remove aria-label="Remover ${escapeHtml(displayName(p))}">
          <svg class="icon" aria-hidden="true"><use href="#i-close"/></svg>
        </button>
      </li>`;
  }).join('')}</ul>
  <div class="clear-row"><button type="button" class="link-btn" data-clear>Esvaziar sacola</button></div>`;

  footEl.innerHTML = `
    <div class="totals">
      <div><span>Total (${state.count} ${state.count === 1 ? 'item' : 'itens'})</span><strong>${brl(state.subtotal)}</strong></div>
      <p class="totals-note">Sinal de 50% para agendar: <strong>${brl(state.subtotal * STORE.depositRate)}</strong></p>
    </div>
    <button type="button" class="btn btn-primary btn-block" data-go-checkout>
      Finalizar pedido <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>
    </button>`;
}

function renderCheckout(state) {
  titleEl.textContent = 'Finalizar pedido';
  const draft = storage.get(DRAFT_KEY, {});
  const minDate = isoDate(addDays(new Date(), STORE.leadTimeDays));

  bodyEl.innerHTML = `
    <form class="checkout" id="checkout-form" novalidate>
      <p class="checkout-intro">Preencha seus dados. Ao enviar, abriremos o WhatsApp com o pedido completo para você confirmar.</p>

      <div class="field" data-field="name">
        <label for="co-name">Nome completo</label>
        <input id="co-name" name="name" autocomplete="name" required minlength="3" maxlength="80" value="${escapeHtml(draft.name || '')}">
        <p class="field-error" id="err-name"></p>
      </div>

      <div class="field-row">
        <div class="field" data-field="date">
          <label for="co-date">Data de retirada</label>
          <input id="co-date" name="date" type="date" min="${minDate}" required>
          <p class="field-hint">A partir de ${minDate.split('-').reverse().join('/')} (2 dias de antecedência).</p>
          <p class="field-error" id="err-date"></p>
        </div>
        <div class="field" data-field="time">
          <label for="co-time">Horário de retirada</label>
          <select id="co-time" name="time" required disabled>
            <option value="">Escolha a data primeiro</option>
          </select>
          <p class="field-error" id="err-time"></p>
        </div>
      </div>
      <p class="field-hint hours-hint">Funcionamento e retirada: ${escapeHtml(hoursSummary())}. Fechado aos domingos.</p>

      <fieldset class="field" data-field="pickup">
        <legend>Forma de retirada</legend>
        <div class="radio-cards">
          ${PICKUP_METHODS.map((m, i) => `
            <label class="radio-card"><input type="radio" name="pickup" value="${m.id}" ${i === 0 ? 'checked' : ''}><span>${escapeHtml(m.label)}</span></label>
          `).join('')}
        </div>
        <p class="field-hint">Endereço: ${escapeHtml(fullAddress())} · <a href="${mapsUrl()}" target="_blank" rel="noopener">ver no mapa</a></p>
        <p class="field-hint">Não fazemos entregas. No Uber Flash, o transporte é de responsabilidade do cliente.</p>
      </fieldset>

      <fieldset class="field" data-field="payment">
        <legend>Forma de pagamento</legend>
        <div class="radio-cards radio-cards--2">
          ${PAYMENT_METHODS.map((m, i) => `
            <label class="radio-card"><input type="radio" name="payment" value="${m.id}" ${i === 0 ? 'checked' : ''}><span>${escapeHtml(m.label)}</span></label>
          `).join('')}
        </div>
      </fieldset>

      <div class="field">
        <label for="co-notes">Observações <small>(opcional)</small></label>
        <textarea id="co-notes" name="notes" rows="3" maxlength="500" placeholder="Restrições alimentares, detalhes da festa…"></textarea>
      </div>

      <div class="field" data-field="terms">
        <label class="check">
          <input type="checkbox" name="terms" required>
          <span>Li e concordo com as <a href="#como-encomendar" data-close-link>políticas de encomenda, retirada e cancelamento</a>.</span>
        </label>
        <p class="field-error" id="err-terms"></p>
      </div>
    </form>`;

  renderCheckoutFoot(state, 'pix');
}

function renderCheckoutFoot(state, payment) {
  const t = computeTotals(state.subtotal, payment);
  footEl.innerHTML = `
    <div class="totals">
      ${t.fee ? `<div><span>Subtotal</span><span>${brl(t.subtotal)}</span></div>
      <div><span>Acréscimo cartão (5,25%)</span><span>${brl(t.fee)}</span></div>` : ''}
      <div class="totals-grand"><span>Total</span><strong>${brl(t.total)}</strong></div>
      <p class="totals-note">Sinal de 50% para agendar: <strong>${brl(t.deposit)}</strong></p>
    </div>
    <button type="submit" form="checkout-form" class="btn btn-whatsapp btn-block" data-submit>
      <svg class="icon" aria-hidden="true"><use href="#i-whatsapp"/></svg> Enviar pedido pelo WhatsApp
    </button>`;
}

function renderSent() {
  titleEl.textContent = 'Pedido pronto!';
  backBtn.hidden = true;
  bodyEl.innerHTML = `
    <div class="drawer-empty sent">
      <span class="sent-badge"><svg class="icon icon-xl" aria-hidden="true"><use href="#i-check"/></svg></span>
      <p><strong>Seu pedido foi aberto no WhatsApp.</strong></p>
      <p>É só tocar em <em>enviar</em> por lá. Depois, aguarde nossa confirmação e o envio dos dados para o sinal de 50%.</p>
      <a class="btn btn-whatsapp" href="${escapeHtml(lastUrl)}" target="_blank" rel="noopener">
        <svg class="icon" aria-hidden="true"><use href="#i-whatsapp"/></svg> Abrir WhatsApp novamente
      </a>
    </div>`;
  footEl.innerHTML = `
    <button type="button" class="btn btn-primary btn-block" data-finish>Já enviei, esvaziar sacola</button>
    <button type="button" class="link-btn" data-keep>Voltar e manter a sacola</button>`;
}

/** Preenche o campo de horário com os horários de retirada do dia escolhido. */
function fillTimeSlots(form) {
  const select = form.time;
  const previous = select.value;
  const day = form.date.value ? hoursFor(form.date.value) : null;
  if (!day) {
    select.innerHTML = `<option value="">${form.date.value ? 'Fechado neste dia' : 'Escolha a data primeiro'}</option>`;
    select.disabled = true;
    return;
  }
  const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const slots = [];
  for (let m = toMin(day.open); m < toMin(day.close); m += 30) {
    slots.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  select.innerHTML = `<option value="">Selecione o horário</option>${slots
    .map((t) => `<option value="${t}" ${t === previous ? 'selected' : ''}>${t}</option>`).join('')}`;
  select.disabled = false;
}

/* ---------- Validação ---------- */

function validateCheckout(form) {
  const errors = {};
  const name = form.name.value.trim();
  const date = form.date.value;
  const minDate = form.date.min;

  if (name.length < 3 || !/[a-zA-ZÀ-ÿ]/.test(name)) errors.name = 'Informe seu nome.';
  if (!date) errors.date = 'Escolha a data de retirada.';
  else if (date < minDate) errors.date = 'As encomendas precisam de 2 dias de antecedência.';
  else if (!hoursFor(date)) errors.date = 'Não abrimos aos domingos. Escolha outra data.';
  if (!form.time.value) {
    errors.time = date && !errors.date ? 'Escolha o horário de retirada.' : 'Escolha a data e depois o horário.';
  } else if (date && hoursFor(date)) {
    const day = hoursFor(date);
    if (form.time.value < day.open || form.time.value >= day.close) errors.time = 'Escolha um horário dentro do funcionamento.';
  }
  if (!form.terms.checked) errors.terms = 'É preciso concordar com as políticas.';

  $$('[data-field]', form).forEach((f) => {
    const key = f.dataset.field;
    const input = f.querySelector('input, select');
    const errEl = $(`#err-${key}`, form);
    const msg = errors[key] || '';
    f.classList.toggle('has-error', Boolean(msg));
    if (errEl) errEl.textContent = msg;
    if (input && errEl) {
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      input.setAttribute('aria-describedby', `err-${key}`);
    }
  });
  return errors;
}

/* ---------- Eventos ---------- */

function onSubmit(e) {
  e.preventDefault();
  const form = e.target.closest('#checkout-form');
  if (!form) return;
  const errors = validateCheckout(form);
  if (Object.keys(errors).length) {
    const first = form.querySelector('.has-error input, .has-error select');
    first?.focus();
    first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast('Confira os campos destacados.', { type: 'error' });
    return;
  }
  const customer = {
    name: form.name.value.trim(),
    date: form.date.value,
    time: form.time.value,
    pickup: form.pickup.value,
    payment: form.payment.value,
    notes: form.notes.value.trim(),
  };
  storage.set(DRAFT_KEY, { name: customer.name });

  const btn = $('[data-submit]', footEl);
  btn.disabled = true;
  btn.classList.add('is-loading');

  lastUrl = whatsappUrl(buildMessage(getState(), customer));
  const win = window.open(lastUrl, '_blank');
  if (win) win.opener = null;
  else {
    // Pop-up bloqueado: a tela seguinte traz o link direto.
    toast('Toque em “Abrir WhatsApp” para enviar seu pedido.', { type: 'info' });
  }
  go('sent');
}

function onBodyClick(e) {
  if (e.target.closest('[data-close-link]')) {
    closeDrawer();
    return;
  }
  if (e.target.closest('[data-clear]')) {
    const box = e.target.closest('[data-clear]').parentElement;
    box.innerHTML = `<span class="confirm-inline" role="group" aria-label="Confirmar esvaziar sacola">
      Esvaziar a sacola?
      <button type="button" class="btn btn-outline btn-sm" data-clear-yes>Sim, esvaziar</button>
      <button type="button" class="link-btn" data-clear-no>Cancelar</button></span>`;
    $('[data-clear-no]', box).focus();
    return;
  }
  if (e.target.closest('[data-clear-yes]')) {
    clearCart();
    toast('Sacola esvaziada.', { type: 'info' });
    titleEl.focus();
    return;
  }
  if (e.target.closest('[data-clear-no]')) {
    render();
    $('[data-clear]', bodyEl)?.focus();
    return;
  }
  const itemEl = e.target.closest('[data-key]');
  if (!itemEl) return;
  const key = itemEl.dataset.key;
  const item = getState().items.find((i) => i.key === key);
  if (!item) return;
  if (e.target.closest('[data-remove]')) {
    removeItem(key);
    toast(`${displayName(item.product)} removido.`, { type: 'info' });
    titleEl.focus();
    return;
  }
  const step = e.target.closest('[data-step]');
  if (step) {
    const dir = step.dataset.step;
    setQty(key, item.qty + Number(dir));
    const again = $(`[data-key="${CSS.escape(key)}"] [data-step="${dir}"]`, bodyEl);
    (again || titleEl).focus();
  }
}

function onBodyChange(e) {
  const input = e.target;
  if (input.matches('[data-qty-input]')) {
    const key = input.closest('[data-key]').dataset.key;
    const item = getState().items.find((i) => i.key === key);
    const v = parseInt(input.value, 10);
    if (Number.isNaN(v)) { input.value = item.qty; return; }
    if (v > 0 && v < item.minQty) {
      toast(`Pedido mínimo de ${item.minQty} unidades por sabor.`, { type: 'info' });
      setQty(key, item.minQty);
      return;
    }
    setQty(key, v);
    return;
  }
  if (input.name === 'payment') renderCheckoutFoot(getState(), input.value);
  if (input.name === 'date') {
    fillTimeSlots(input.form);
    if (input.value && !hoursFor(input.value)) validateCheckout(input.form);
  }
  const field = input.closest('.has-error');
  if (field && view === 'checkout') validateCheckout($('#checkout-form', bodyEl));
}

function onFootClick(e) {
  if (e.target.closest('[data-go-checkout]')) go('checkout');
  if (e.target.closest('[data-finish]')) {
    clearCart();
    closeDrawer();
    toast('Obrigada! Você é a engrenagem que move este negócio.', { duration: 5000 });
  }
  if (e.target.closest('[data-keep]')) go('cart');
}
