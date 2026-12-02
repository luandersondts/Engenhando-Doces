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
  whatsapp: '5571993418736',
  whatsappDisplay: '(71) 99341-8736',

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
