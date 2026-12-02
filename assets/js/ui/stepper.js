import { escapeHtml } from '../utils.js';

/**
 * Controle de quantidade reutilizável (−  n  +).
 * Os botões usam data-step="-1|1" e o campo data-qty-input; quem usa o
 * componente trata os eventos por delegação.
 */
export function stepperHtml({ qty, min = 1, label = 'Quantidade', removeAtMin = false }) {
  const minusIcon = removeAtMin && qty <= min ? 'i-trash' : 'i-minus';
  const minusLabel = removeAtMin && qty <= min ? `Remover ${label}` : `Diminuir ${label}`;
  return `
    <div class="stepper">
      <button type="button" class="stepper-btn" data-step="-1" aria-label="${escapeHtml(minusLabel)}"
        ${!removeAtMin && qty <= min ? 'disabled' : ''}>
        <svg class="icon" aria-hidden="true"><use href="#${minusIcon}"/></svg>
      </button>
      <input class="stepper-input" type="number" inputmode="numeric" min="${min}" max="999" step="1"
        value="${qty}" data-qty-input aria-label="${escapeHtml(label)}">
      <button type="button" class="stepper-btn" data-step="1" aria-label="Aumentar ${escapeHtml(label)}">
        <svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg>
      </button>
    </div>`;
}
