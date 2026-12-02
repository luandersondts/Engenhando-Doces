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

/** Monta o texto do pedido enviado pelo WhatsApp. */
export function buildMessage(state, customer) {
  const totals = computeTotals(state.subtotal, customer.payment);
  const lines = [];
  lines.push(`*Novo pedido – ${STORE.name}*`);
  lines.push('');
  lines.push(`*Cliente:* ${customer.name}`);
  lines.push(`*Retirada:* ${formatDateBR(customer.date)}${customer.time ? ` às ${customer.time}` : ''}`);
  lines.push(`*Forma de retirada:* ${labelOf(PICKUP_METHODS, customer.pickup)}`);
  lines.push(`*Pagamento:* ${labelOf(PAYMENT_METHODS, customer.payment)}`);
  lines.push('');
  lines.push('*Itens*');
  state.items.forEach((item, i) => {
    const p = item.product;
    lines.push(`${i + 1}. ${item.qty}× ${displayName(p)} — ${brl(item.unitPrice * item.qty)}`);
    describeOptions(p, item.options).forEach((d) => lines.push(`   • ${d}`));
    if (item.qty > 1) lines.push(`   • ${brl(item.unitPrice)} cada`);
  });
  lines.push('');
  lines.push(`Subtotal: ${brl(totals.subtotal)}`);
  if (totals.fee) lines.push(`Acréscimo cartão (5,25%): ${brl(totals.fee)}`);
  lines.push(`*Total: ${brl(totals.total)}*`);
  lines.push(`Sinal para agendar (50%): ${brl(totals.deposit)}`);
  if (customer.notes) {
    lines.push('');
    lines.push(`*Observações:* ${customer.notes}`);
  }
  lines.push('');
  lines.push('Li e concordo com as políticas de encomenda, retirada e cancelamento.');
  return lines.join('\n');
}

export function whatsappUrl(message) {
  const text = encodeURIComponent(message);
  const phone = STORE.whatsapp.replace(/\D/g, '');
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}
