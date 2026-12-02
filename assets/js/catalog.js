/**
 * Catálogo da Engenhando Doces — transcrito dos cardápios oficiais 2026
 * (Bolos, Bolos Afetivos, Doces e Pãozinho Delícia).
 *
 * Tipos de produto:
 *  - "cake": produto montável (tamanho, massa, recheios/coberturas). O preço
 *    depende do tamanho e da categoria do sabor (tradicional/especial).
 *  - "kit":  Kit Festa (tamanho, recheio, sabor do docinho, tema).
 *  - "unit": item vendido por unidade (doces, pãezinhos, lembrancinhas).
 */

/* ---------- Listas de sabores compartilhadas ---------- */

const m = (name, premium = false) => ({ name, premium });

const MASSAS_FESTA = [
  m('Baunilha'), m('Chocolate'), m('Mista (chocolate e baunilha)'),
  m('Red velvet', true), m('Nozes', true), m('Tapioca', true),
];

const MASSAS_VULCAO_GOURMET = [
  m('Baunilha'), m('Chocolate'), m('Red velvet', true), m('Nozes', true),
];

const MASSAS_CASEIRAS = [
  m('Baunilha'), m('Chocolate'), m('Cenoura'), m('Mesclado'), m('Laranja'),
  m('Limão'), m('Queijo'), m('Paçoca'), m('Oreo'),
  m('Red velvet', true), m('Tapioca', true),
];

const TRADICIONAIS = [
  'Brigadeiro Tradicional', 'Brigadeiro Meio Amargo', 'Beijinho', 'Casadinho',
  'Doce de Leite', 'Ninho', 'Paçoca', 'Prestígio',
];

const ESPECIAIS = [
  'Brigadeiro Crocante de Amendoim', 'Brigadeiro com Geleia de Morango',
  'Coco com Abacaxi', 'Damasco', 'Maracujá', 'Ninho com Geleia de Morango',
  'Ninho com Geleia de Frutas Vermelhas', 'Ninho com Geleia de Frutas Amarelas',
  'Ninho com Uva', 'Nozes', 'Olho de Sogra',
];

const COBERTURAS_ESPECIAIS_BASE = [
  'Brigadeiro Crocante de Amendoim', 'Brigadeiro com Geleia de Morango',
  'Coco com Abacaxi', 'Ninho com Geleia de Morango',
  'Ninho com Geleia de Frutas Vermelhas', 'Ninho com Geleia de Frutas Amarelas',
  'Ninho com Uva', 'Olho de Sogra',
];

const COBERTURAS_ESPECIAIS_CASEIRINHO = [...COBERTURAS_ESPECIAIS_BASE, 'Oreo', 'Romeu e Julieta'];

const size = (id, detail, trad, esp, none) => ({
  id, detail, prices: { trad, esp, ...(none != null ? { none } : {}) },
});

/* ---------- Categorias ---------- */

export const CATEGORIES = [
  { id: 'bolos', name: 'Bolos', blurb: 'Bolos de festa, tortas e fatias para todas as comemorações.' },
  { id: 'afetivos', name: 'Bolos Afetivos', blurb: 'Bolos caseiros com fatias de aproximadamente 100 g, sabor de casa de vó.' },
  { id: 'doces', name: 'Doces', blurb: 'Brigadeiros, bombons, trufas e lembrancinhas para a sua festa.' },
  { id: 'kits', name: 'Kits & Degustação', blurb: 'Kits completos para festas e a caixa para conhecer nossos sabores.' },
  { id: 'paozinho', name: 'Pãozinho Delícia', blurb: 'Pãezinhos doces e salgados. Pedido mínimo de 10 unidades por sabor.' },
];

/* ---------- Produtos montáveis ---------- */

const CAKES = [
  {
    id: 'vulcao-gourmet',
    category: 'bolos',
    kind: 'cake',
    name: 'Vulcão Gourmet',
    image: 'vulcao-gourmet',
    focal: '50% 70%',
    short: '24 cm de diâmetro, tamanho único. 1 massa e 2 recheios.',
    description: 'Nosso bolo vulcão gourmet tem 24 cm de diâmetro (tamanho único). Você escolhe 1 sabor de massa e 2 recheios.',
    sizes: [size('Único', '24 cm', 140, 160)],
    massas: MASSAS_VULCAO_GOURMET,
    fillings: { label: 'Recheio', count: 2, trad: TRADICIONAIS, esp: ESPECIAIS },
  },
  {
    id: 'torta-de-vitrine',
    category: 'bolos',
    kind: 'cake',
    name: 'Torta de Vitrine',
    image: 'torta-vitrine',
    focal: '50% 45%',
    short: '3 camadas de massa e 2 de recheio. De 10 a 30 fatias.',
    description: 'Nossas tortas têm como padrão 3 camadas de massa e 2 de recheio. Você escolhe 1 sabor de massa e 2 recheios.',
    sizes: [
      size('P', '15 cm · 10 fatias', 175, 185),
      size('M', '20 cm · 20 fatias', 230, 245),
      size('G', '25 cm · 30 fatias', 300, 315),
    ],
    massas: MASSAS_FESTA,
    fillings: { label: 'Recheio', count: 2, trad: TRADICIONAIS, esp: ESPECIAIS },
  },
  {
    id: 'naked-cake',
    category: 'bolos',
    kind: 'cake',
    name: 'Naked Cake',
    image: 'naked-cake',
    focal: '50% 35%',
    short: 'O charme rústico do bolo sem cobertura. De 5 a 50 fatias.',
    description: 'Os Naked Cakes de 15 e 20 cm têm como padrão 4 camadas de massa e 3 de recheio. Os de 11, 25 e 30 cm têm 3 camadas de massa e 2 de recheio. Você escolhe 1 sabor de massa e 2 recheios.',
    sizes: [
      size('PP', '11 cm · 5 a 6 fatias', 60, 70),
      size('P', '15 cm · 10 fatias', 135, 145),
      size('M', '20 cm · 20 fatias', 170, 185),
      size('G', '25 cm · 30 fatias', 220, 240),
      size('GG', '30 cm · 50 fatias', 275, 290),
    ],
    massas: MASSAS_FESTA,
    fillings: { label: 'Recheio', count: 2, trad: TRADICIONAIS, esp: ESPECIAIS },
  },
  {
    id: 'bolo-decorado',
    category: 'bolos',
    kind: 'cake',
    name: 'Bolo Decorado',
    image: 'bolo-decorado',
    focal: '50% 15%',
    short: 'Decoração temática, 4 camadas de massa e 3 de recheio.',
    description: 'Nossos bolos decorados têm como padrão 4 camadas de massa e 3 de recheio. Você escolhe 1 sabor de massa e 2 recheios. Conte o tema da festa nas observações.',
    sizes: [
      size('PP', '11 cm · 5 a 6 fatias', 120, 130),
      size('P', '15 cm · 10 fatias', 180, 195),
      size('M', '20 cm · 20 fatias', 230, 250),
      size('G', '25 cm · 30 fatias', 310, 330),
      size('GG', '30 cm · 50 fatias', 360, 380),
    ],
    massas: MASSAS_FESTA,
    fillings: { label: 'Recheio', count: 2, trad: TRADICIONAIS, esp: ESPECIAIS },
    askNotes: 'Tema e cores da decoração',
  },
  {
    id: 'bolo-pra-corte',
    category: 'bolos',
    kind: 'cake',
    name: 'Bolo pra Corte',
    image: 'bolo-corte',
    short: 'Retangular, ideal para servir muitos convidados. 30 ou 50 fatias.',
    description: 'Bolo retangular com 3 camadas de massa e 2 de recheio. Você escolhe 1 sabor de massa e 2 recheios.',
    sizes: [
      size('P', '24 × 34 cm · 30 fatias', 220, 240),
      size('M', '26 × 37 cm · 50 fatias', 275, 290),
    ],
    massas: MASSAS_FESTA,
    fillings: { label: 'Recheio', count: 2, trad: TRADICIONAIS, esp: ESPECIAIS },
  },
  {
    id: 'fatias-individuais',
    category: 'bolos',
    kind: 'cake',
    name: 'Fatias Individuais',
    image: 'fatias',
    focal: '50% 50%',
    short: 'Praticidade no tamanho ideal para servir seus convidados.',
    description: 'Perfeitas para quem quer praticidade, no tamanho ideal para servir seus convidados. Escolha a massa e o recheio e a quantidade de fatias.',
    sizes: [size('Fatia', 'unidade', 8, 9.5)],
    massas: MASSAS_FESTA,
    fillings: { label: 'Recheio', count: 1, trad: TRADICIONAIS, esp: ESPECIAIS },
    unitLabel: 'fatia',
  },

  /* ----- Bolos afetivos ----- */
  {
    id: 'caseirinho',
    category: 'afetivos',
    kind: 'cake',
    name: 'Caseirinho',
    image: 'caseirinho',
    focal: '50% 45%',
    short: 'Bolo caseiro com ou sem cobertura. De 4 a 20 fatias.',
    description: 'Nossos bolos caseiros têm fatias de aproximadamente 100 g. Você escolhe 1 sabor de massa e 1 cobertura (ou sem cobertura).',
    sizes: [
      size('PP', '12 cm · 4 fatias', 20, 23, 16),
      size('P', '16 cm · 8 fatias', 35, 38, 25),
      size('M', '20 cm · 10 a 12 fatias', 45, 48, 38),
      size('G', '24 cm · 20 fatias', 75, 85, 60),
    ],
    massas: MASSAS_CASEIRAS,
    fillings: {
      label: 'Cobertura', count: 1, allowNone: true,
      trad: TRADICIONAIS, esp: COBERTURAS_ESPECIAIS_CASEIRINHO,
    },
  },
  {
    id: 'piscina',
    category: 'afetivos',
    kind: 'cake',
    name: 'Bolo Piscina',
    image: 'piscina',
    focal: '50% 50%',
    short: 'Aquele bolo caseiro com muito recheio por cima. M ou G.',
    description: 'Nossos bolos caseiros têm fatias de aproximadamente 100 g. Você escolhe 1 sabor de massa e 1 recheio.',
    sizes: [
      size('M', '20 cm · 10 a 12 fatias', 48, 52),
      size('G', '24 cm · 20 fatias', 85, 93),
    ],
    massas: MASSAS_CASEIRAS,
    fillings: { label: 'Recheio', count: 1, trad: TRADICIONAIS, esp: ESPECIAIS },
  },
  {
    id: 'vulcao-premium',
    category: 'afetivos',
    kind: 'cake',
    name: 'Vulcão Premium',
    image: 'vulcao-premium',
    focal: '50% 50%',
    short: 'Bolo caseiro com decoração especial. M ou G.',
    description: 'Nosso Vulcão Premium tem fatias de aproximadamente 100 g e uma decoração especial. Você escolhe 1 sabor de massa e 1 cobertura.',
    sizes: [
      size('M', '20 cm · 10 fatias', 72.9, 79.9),
      size('G', '24 cm · 20 fatias', 99, 109),
    ],
    massas: MASSAS_CASEIRAS,
    fillings: { label: 'Cobertura', count: 1, trad: TRADICIONAIS, esp: COBERTURAS_ESPECIAIS_BASE },
  },
];

/* ---------- Kits ---------- */

const KITS = [
  {
    id: 'kit-festa',
    category: 'kits',
    kind: 'kit',
    name: 'Kit Festa',
    image: 'kit-festa',
    short: 'Bolo temático, docinhos, cupcakes e pirulitos personalizados.',
    description: 'Kit personalizado para a quantidade ideal de convidados: bolo temático com topo simples, docinhos (1 sabor), cupcakes de chantilly e pirulitos personalizados com scrap de papelaria. Recheio especial tem acréscimo de 10%.',
    sizes: [
      { id: 'PP', detail: 'Bolo 11 cm (5 a 6 fatias) · 10 docinhos · 3 cupcakes · 3 pirulitos', price: 210 },
      { id: 'P', detail: 'Bolo 15 cm (10 fatias) · 20 docinhos · 5 cupcakes · 5 pirulitos', price: 260 },
      { id: 'M', detail: 'Bolo 20 cm (20 fatias) · 25 docinhos · 6 cupcakes · 6 pirulitos', price: 330 },
      { id: 'G', detail: 'Bolo 25 cm (30 fatias) · 30 docinhos · 8 cupcakes · 8 pirulitos', price: 440 },
    ],
    fillings: { label: 'Recheio do bolo', count: 1, trad: TRADICIONAIS, esp: ESPECIAIS },
    docinhos: ['Casadinho', 'Brigadeiro', 'Beijinho', 'Ninho com Nutella', 'Churros', 'Uva'],
    askNotes: 'Tema da festa',
  },
];

/* ---------- Itens por unidade ---------- */

const unit = (category, group, name, price, extra = {}) => ({
  id: `${category}-${slug(group)}-${slug(name)}`,
  category, group, kind: 'unit', name, price, ...extra,
});

function slug(text) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

const brigClassicos = [
  'Brigadeiro tradicional', 'Brigadeiro meio amargo', 'Brigadeiro branco', 'Beijinho',
  'Casadinho', 'Cajuzinho', 'Dois amores', 'Morangoninho', 'Ninho sem Nutella',
  'Nesquik', 'Prestígio', 'Paçoca', 'Sensação',
];
const brigEspeciais = [
  'Caramelo salgado', 'Coco queimado', 'Coco com doce de leite', 'Café churros',
  'Ferrero Rocher', 'Napolitano', 'Limão', 'Ninho com Nutella', 'Moranguinho',
  'Oreo', 'Olho de sogra', 'Romeu e Julieta', 'Uva coberta', 'Três amores',
];
const PIRULITO_SABORES = ['Brigadeiro', 'Beijinho', 'Casadinho', 'Doce de Leite', 'Ninho'];

const DOCES = [
  ...brigClassicos.map((n) => unit('doces', 'Brigadeiros clássicos', n, 2.3)),
  ...brigEspeciais.map((n) => unit('doces', 'Brigadeiros especiais', n, 2.5)),
  unit('doces', 'Brigadeiros premium', 'Pistache', 3.5),
  unit('doces', 'Brigadeiros premium', 'Maracujá', 2.8),
  unit('doces', 'Brigadeiros premium', 'Brigadeiro 70%', 2.8),
  unit('doces', 'Brigadeiros premium', 'Brigadeiro com sequilho', 3.0),
  unit('doces', 'Brigadeiros premium', 'Confeitinho', 3.1),

  unit('doces', 'Bombons e doces finos', 'Bombom Croc', 3.2),
  unit('doces', 'Bombons e doces finos', 'Bombom Sonho de Valsa', 3.0),
  unit('doces', 'Bombons e doces finos', 'Bombom de nozes', 3.3),
  unit('doces', 'Bombons e doces finos', 'Bombom de chocolate', 3.1),
  unit('doces', 'Bombons e doces finos', 'Bombom de coco', 3.1),
  unit('doces', 'Bombons e doces finos', 'Bombom de casadinho', 3.1),
  unit('doces', 'Bombons e doces finos', 'Bombom de damasco', 3.2),
  unit('doces', 'Bombons e doces finos', 'Bombom de Romeu e Julieta', 3.2),
  unit('doces', 'Bombons e doces finos', 'Carmelitas', 3.6),
  unit('doces', 'Bombons e doces finos', 'Morango coberto', 4.9),
  unit('doces', 'Bombons e doces finos', 'Uva banhada', 3.1),

  ...['Brigadeiro', 'Casadinho', 'Coco', 'Doce de leite', 'Ninho', 'Paçoca']
    .map((n) => unit('doces', 'Trufas', n, 3.0)),
  unit('doces', 'Trufas', 'Olho de sogra', 3.2),
  unit('doces', 'Trufas', 'Brigadeiro com crocante de amendoim', 3.2),
  unit('doces', 'Trufas', 'Maracujá', 3.3),
  unit('doces', 'Trufas', 'Ninho com Nutella', 3.3),
  unit('doces', 'Trufas', 'Oreo', 3.2),

  unit('doces', 'Lembrancinhas', 'Cupcake de brigadeiro', 8.0),
  unit('doces', 'Lembrancinhas', 'Cupcake de chantininho', 7.0),
  unit('doces', 'Lembrancinhas', 'Pirulito de chocolate', 10.0, { flavors: PIRULITO_SABORES }),
  unit('doces', 'Lembrancinhas', 'Pirulito de sequilho', 13.0, { flavors: PIRULITO_SABORES }),
  unit('doces', 'Lembrancinhas', 'Bombom pequeno', 4.0),
  unit('doces', 'Lembrancinhas', 'Bombom gigante', 8.5),
  unit('doces', 'Lembrancinhas', 'Bem-casado de bolo', 4.5),
  unit('doces', 'Lembrancinhas', 'Bem-casado de sequilho', 5.5),
  unit('doces', 'Lembrancinhas', 'Bem-casado de brownie', 6.5),
];

const DEGUSTACAO = [
  unit('kits', 'Degustação', 'Caixa Degustação', 79.9, {
    image: 'degustacao',
    focal: '50% 40%',
    description: 'Uma caixa com 30 doces: 15 tradicionais e 15 especiais, com até 10 sabores à sua escolha. É a forma de conhecer sabores, texturas, aroma e apresentação antes da festa. Em caso de restrição alimentar, informe os sabores que não deseja.',
    askNotes: 'Sabores desejados (até 10) e restrições alimentares',
  }),
];

const PAOZINHO_MIN = 10;
const PAOZINHO = [
  ['Salgados', 'Queijo parmesão sem recheio', 2.0],
  ['Salgados', 'Queijo parmesão com recheio', 2.8],
  ['Salgados', 'Queijo do reino', 3.3],
  ['Salgados', 'Gorgonzola', 3.3],
  ['Salgados', 'Gorgonzola com geleia de damasco', 3.7],
  ['Salgados', 'Gorgonzola com geleia de frutas vermelhas', 3.7],
  ['Salgados', 'Peito de peru', 3.3],
  ['Salgados', 'Salame', 3.3],
  ['Salgados', 'Camarão', 4.3],
  ['Doces', 'Brigadeiro', 3.0],
  ['Doces', 'Coco', 3.0],
  ['Doces', 'Churros', 3.0],
  ['Doces', 'Ninho com Nutella', 3.5],
  ['Doces', 'Ninho com geleia de frutas vermelhas', 3.5],
  ['Doces', 'Romeu e Julieta', 3.0],
].map(([g, n, p]) => unit('paozinho', g, n, p, { minQty: PAOZINHO_MIN }));

export const PRODUCTS = [...CAKES, ...KITS, ...DEGUSTACAO, ...DOCES, ...PAOZINHO];

export const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

/** Itens exibidos como cartões com foto (os demais aparecem em listas). */
export const isFeatured = (p) => p.kind !== 'unit' || Boolean(p.image);

/* ---------- Regras de preço ---------- */

const round2 = (n) => Math.round(n * 100) / 100;

/**
 * Calcula o preço unitário de um item montável a partir das escolhas.
 * @returns {{ price: number, tier: 'none'|'trad'|'esp' }}
 */
export function priceFor(product, options = {}) {
  if (product.kind === 'unit') return { price: product.price, tier: null };

  const fillings = options.fillings || [];
  const hasEsp = fillings.some((f) => product.fillings.esp.includes(f));

  if (product.kind === 'kit') {
    const s = product.sizes.find((x) => x.id === options.size);
    if (!s) return { price: 0, tier: null };
    const base = hasEsp ? s.price * 1.1 : s.price;
    return { price: round2(base), tier: hasEsp ? 'esp' : 'trad' };
  }

  const s = product.sizes.find((x) => x.id === options.size);
  if (!s) return { price: 0, tier: null };
  const none = product.fillings.allowNone && fillings.length === 1 && fillings[0] === NO_TOPPING;
  const tier = none ? 'none' : hasEsp ? 'esp' : 'trad';
  let price = s.prices[tier];
  const massa = product.massas.find((x) => x.name === options.massa);
  if (massa?.premium) price *= 1.1;
  return { price: round2(price), tier };
}

export const NO_TOPPING = 'Sem cobertura';

/** Menor preço possível — usado no "a partir de". */
export function startingPrice(product) {
  if (product.kind === 'unit') return product.price;
  if (product.kind === 'kit') return Math.min(...product.sizes.map((s) => s.price));
  return Math.min(...product.sizes.flatMap((s) => Object.values(s.prices)));
}
