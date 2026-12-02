import { $, escapeHtml } from '../utils.js';

/**
 * Exibe uma notificação curta. `action` opcional: { label, onClick }.
 */
const MAX_VISIBLE = 2;

/** Diálogos modais ficam na "top layer": o aviso precisa morar dentro deles. */
function currentRegion() {
  const host = document.querySelector('dialog[open]');
  const main = $('[data-toasts]');
  if (!host) return main;
  let region = host.querySelector(':scope > .toast-region');
  if (!region) {
    region = document.createElement('div');
    region.className = 'toast-region';
    region.setAttribute('aria-live', 'polite');
    host.append(region);
  }
  return region;
}

export function toast(message, { action, type = 'success', duration = 3800 } = {}) {
  const region = currentRegion();
  const visible = [...document.querySelectorAll('.toast')];
  visible.slice(0, Math.max(0, visible.length - MAX_VISIBLE + 1)).forEach((t) => t.remove());
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.innerHTML = `
    <span>${escapeHtml(message)}</span>
    ${action ? `<button type="button" class="toast-action">${escapeHtml(action.label)}</button>` : ''}
  `;
  if (action) {
    el.querySelector('.toast-action').addEventListener('click', () => {
      action.onClick();
      dismiss();
    });
  }
  region.append(el);
  requestAnimationFrame(() => el.classList.add('is-visible'));

  let timer = setTimeout(dismiss, duration);
  el.addEventListener('mouseenter', () => clearTimeout(timer));
  el.addEventListener('mouseleave', () => { timer = setTimeout(dismiss, 1500); });

  function dismiss() {
    clearTimeout(timer);
    el.classList.remove('is-visible');
    el.addEventListener('transitionend', () => el.remove(), { once: true });
    setTimeout(() => el.remove(), 400);
  }
}
