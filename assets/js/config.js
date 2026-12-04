/**
 * Configurações da loja — edite aqui sem mexer no restante do código.
 */
export const STORE = {
  name: 'Engenhando Doces',
  tagline: 'Confeitaria',

  /**
   * Número do WhatsApp que recebe os pedidos.
   * Formato: código do país + DDD + número, apenas dígitos. Ex.: '5561999998888'.
   * Se ficar vazio, o WhatsApp abre com a mensagem pronta e o cliente
   * escolhe o contato manualmente.
   */
  whatsapp: '5571993857770',
  whatsappDisplay: '(71) 99385-7770',

  instagram: 'https://www.instagram.com/engenhandodoces/',
  tiktok: 'https://www.tiktok.com/@engenhandodoces',

  /** Endereço de retirada. */
  address: {
    street: 'Rua Jornalista Luiz Eduardo Lobo, 105',
    district: 'São Marcos',
    city: 'Salvador',
    state: 'BA',
    zip: '41260-045',
  },

  /** Antecedência mínima para encomendas (em dias). */
  leadTimeDays: 2,

  /** Acréscimo no cartão de crédito (fração). */
  creditCardFee: 0.0525,

  /** Percentual de sinal para agendar o pedido. */
  depositRate: 0.5,

  /** Acréscimo de massas especiais e do recheio especial no Kit Festa. */
  premiumRate: 0.1,

  /** Chave de armazenamento local do carrinho. */
  storageKey: 'engenhando-doces:cart:v1',
};

export const PAYMENT_METHODS = [
  { id: 'pix', label: 'PIX' },
  { id: 'dinheiro', label: 'Espécie (dinheiro)' },
  { id: 'transferencia', label: 'Transferência' },
  { id: 'credito', label: 'Cartão de crédito (+5,25%)' },
];

export const PICKUP_METHODS = [
  { id: 'local', label: 'Retirada no local' },
  { id: 'uber', label: 'Uber Flash (solicitado por mim)' },
];

export const fullAddress = (a = STORE.address) => `${a.street} - ${a.district}, ${a.city} - ${a.state}, ${a.zip}`;

export const mapsUrl = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress())}`;

/**
 * Horário de funcionamento e retirada. Dias: 0 = domingo … 6 = sábado.
 * Dias que não aparecem aqui ficam fechados.
 */
export const OPENING_HOURS = [
  { days: [1, 2, 3, 4, 5], label: 'Segunda a sexta', short: 'Seg a sex', open: '08:00', close: '17:00' },
  { days: [6], label: 'Sábado', short: 'Sáb', open: '08:00', close: '14:00' },
];

/** Horário do dia de uma data AAAA-MM-DD, ou null se estiver fechado. */
export function hoursFor(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const weekday = new Date(y, m - 1, d).getDay();
  return OPENING_HOURS.find((h) => h.days.includes(weekday)) || null;
}

const hourLabel = (hhmm) => `${Number(hhmm.slice(0, 2))}h${hhmm.slice(3) === '00' ? '' : hhmm.slice(3)}`;

/** "Seg a sex 8h às 17h · Sáb 8h às 14h" */
export const hoursSummary = () => OPENING_HOURS
  .map((h) => `${h.short} ${hourLabel(h.open)} às ${hourLabel(h.close)}`).join(' · ');
