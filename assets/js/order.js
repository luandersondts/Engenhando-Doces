import { STORE, PAYMENT_METHODS, PICKUP_METHODS } from './config.js';
import { brl, round2, formatDateBR } from './utils.js';

/** Descrição curta das escolhas de uma linha do carrinho. */
export function describeOptions(product, options = {}) {
  const parts = [];
  if (options.size && product.sizes?.length > 1) parts.push(`Tamanho ${options.size}`);
  if (options.massa) parts.push(`Massa ${options.massa}`);
  if (options.fillings?.length) {
    const label = product.fillings?.label || 'Recheio';
    parts.push(`${label}: ${options.fillings.join(' + ')}`);
  }
  if (options.docinho) parts.push(`Docinhos: ${options.docinho}`);
  if (options.flavor) parts.push(`Sabor: ${options.flavor}`);
  if (options.notes) parts.push(`Obs.: ${options.notes}`);
  return parts;
}

export function displayName(product) {
  if (product.kind !== 'unit') return product.name;
  if (product.category === 'paozinho') return `Pãozinho ${product.group === 'Doces' ? 'doce' : 'salgado'} – ${product.name}`;
  if (product.group?.startsWith('Brigadeiros')) return `${product.name} (${product.group.toLowerCase()})`;
  if (product.group === 'Trufas') return `Trufa de ${product.name.toLowerCase()}`;
  return product.name;
}

export function computeTotals(subtotal, payment) {
  const fee = payment === 'credito' ? round2(subtotal * STORE.creditCardFee) : 0;
  const total = round2(subtotal + fee);
  const deposit = round2(total * STORE.depositRate);
  return { subtotal, fee, total, deposit };
}

const labelOf = (list, id) => list.find((x) => x.id === id)?.label || id;

const DIVIDER = '━━━━━━━━━━━━━━━';
const BULLET = '•';

/** Junta uma lista em português: "A", "A e B", "A, B e C". */
const joinPt = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} e ${list.at(-1)}`);

/** Título do item na mensagem: produto e, quando há opções de tamanho, o tamanho. */
function itemTitle(product, options) {
  const name = displayName(product).replace(' – ', ' · ');
  return options.size && product.sizes?.length > 1 ? `${name} · Tamanho ${options.size}` : name;
}

/** Linhas de opções do item, cada uma começando no início da linha. */
function itemDetails(product, options) {
  const details = [];
  if (options.massa) details.push(`Massa: ${options.massa}`);
  if (options.fillings?.length) {
    const label = product.fillings?.label || 'Recheio';
    details.push(`${options.fillings.length > 1 ? `${label}s` : label}: ${joinPt(options.fillings)}`);
  }
  if (options.docinho) details.push(`Docinhos: ${options.docinho}`);
  if (options.flavor) details.push(`Sabor: ${options.flavor}`);
  if (options.notes) details.push(`Obs.: ${options.notes}`);
  return details.map((d) => `${BULLET} ${d}`);
}

function itemTotalLine(item) {
  const total = `*${brl(item.unitPrice * item.qty)}*`;
  return item.qty === 1 ? `1 un. → ${total}` : `${item.qty} un. × ${brl(item.unitPrice)} → ${total}`;
}

/** Monta o texto do pedido enviado pelo WhatsApp. */
export function buildMessage(state, customer) {
  const totals = computeTotals(state.subtotal, customer.payment);
  const when = `${formatDateBR(customer.date)}${customer.time ? ` às ${customer.time}` : ''}`;
  const lines = [
    `🧁 *NOVO PEDIDO · ${STORE.name.toUpperCase()}*`,
    '',
    `👤 *Cliente:* ${customer.name}`,
    `📅 *Retirada:* ${when}`,
    `📍 *Como retirar:* ${labelOf(PICKUP_METHODS, customer.pickup)}`,
    `💳 *Pagamento:* ${labelOf(PAYMENT_METHODS, customer.payment)}`,
    '',
    DIVIDER,
    '🛍️ *ITENS DO PEDIDO*',
  ];

  state.items.forEach((item, i) => {
    lines.push('', `*${i + 1}. ${itemTitle(item.product, item.options)}*`);
    lines.push(...itemDetails(item.product, item.options));
    lines.push(itemTotalLine(item));
  });

  lines.push(DIVIDER, '', `💰 *TOTAL: ${brl(totals.total)}*`);
  if (totals.fee) lines.push(`_Inclui acréscimo do cartão (5,25%): ${brl(totals.fee)}_`);
  lines.push(`_Sinal para agendar (50%): ${brl(totals.deposit)}_`);

  if (customer.notes) lines.push('', '📝 *Observações:*', customer.notes);

  lines.push('', '✅ Li e concordo com as políticas de encomenda, retirada e cancelamento.');
  return lines.join('\n');
}

/**
 * Link que abre o WhatsApp com a mensagem pronta.
 * Usa api.whatsapp.com direto: o atalho wa.me passa por um redirecionamento
 * que corrompe emojis (viram pontos de interrogação) no WhatsApp Web e Desktop.
 */
export function whatsappUrl(message) {
  const params = new URLSearchParams();
  const phone = STORE.whatsapp.replace(/\D/g, '');
  if (phone) params.set('phone', phone);
  params.set('text', message);
  return `https://api.whatsapp.com/send?${params.toString().replace(/\+/g, '%20')}`;
}
