# Engenhando Doces — Loja virtual

Site estático (HTML, CSS e JavaScript puro, sem build) com o cardápio 2026 completo
(Bolos, Bolos Afetivos, Doces, Kits e Pãozinho Delícia), carrinho persistente e
envio do pedido pelo WhatsApp.

## Antes de publicar

1. **Número do WhatsApp:** está configurado com o número de teste `(71) 99341-8736`.
   Para trocar, edite `whatsapp` e `whatsappDisplay` em `assets/js/config.js` e o
   número que aparece em `index.html` (seção Contato, rodapé e JSON-LD).
2. **Domínio:** troque `https://www.seudominio.com.br` em `sitemap.xml` e `robots.txt`.

## Rodar localmente

Os scripts são módulos ES, então abra por um servidor (não com duplo clique):

```bash
cd engenhando-doces
python3 -m http.server 8080
```

Acesse http://localhost:8080.

## Publicar

Qualquer hospedagem estática serve: Netlify, Vercel, GitHub Pages, Cloudflare Pages
ou Hostinger. Envie a pasta inteira; `404.html` já está pronto.

## Onde editar

| O quê | Arquivo |
|---|---|
| WhatsApp, prazo, taxa do cartão, sinal | `assets/js/config.js` |
| Produtos, preços, massas e recheios | `assets/js/catalog.js` |
| Texto da mensagem do pedido | `assets/js/order.js` |
| Textos institucionais, políticas, FAQ | `index.html` |
| Cores e fontes | topo de `assets/css/styles.css` (variáveis `:root`) |
| Fotos | `assets/img/` (WebP; versão `-sm` para miniaturas) |

## Regras de preço implementadas

- Cada bolo tem preço **tradicional** e **especial**. Se qualquer recheio ou cobertura escolhido for especial, vale o preço especial.
- Massas **Red velvet, Nozes e Tapioca**: +10%.
- Caseirinho: opção **sem cobertura**, com o preço próprio.
- Kit Festa: recheio especial com +10%.
- Pãozinho Delícia: **mínimo de 10 por sabor**.
- Checkout: cartão de crédito com **+5,25%**, sinal de **50%**, data de retirada com no mínimo **2 dias** de antecedência.
- Os preços salvos no navegador são sempre recalculados a partir do catálogo, nunca confiados.

## Estrutura

```
index.html            página única (SEO, JSON-LD, Open Graph)
assets/css/styles.css estilos mobile-first
assets/js/
  config.js           configurações da loja
  catalog.js          cardápio e regras de preço
  cart.js             carrinho com localStorage
  order.js            totais e mensagem do WhatsApp
  utils.js            utilitários
  main.js             inicialização
  ui/                 menu, modal do produto, sacola/checkout, avisos
```
