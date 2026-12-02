import { STORE } from './config.js';
import { getState, subscribe } from './cart.js';
import { whatsappUrl } from './order.js';
import { brl, $, $$ } from './utils.js';
import { initMenu, selectCategory } from './ui/menu.js';
import { initProductModal, openProduct } from './ui/product-modal.js';
import { initDrawer, openDrawer } from './ui/drawer.js';
import { toast } from './ui/toast.js';

function initHeader() {
  const header = $('.site-header');
  const toggle = $('.menu-toggle');
  const nav = $('#main-nav');

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Destaca a seção visível no menu.
  const links = $$('a[href^="#"]', nav);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((l) => {
    const section = document.querySelector(l.getAttribute('href'));
    if (section) spy.observe(section);
  });
}

function initCartIndicators() {
  const buttons = $$('.cart-button');
  const badge = $('[data-cart-count]');
  const bar = $('[data-cart-bar]');
  const barCount = $('[data-cart-bar-count]');
  const barTotal = $('[data-cart-bar-total]');

  const update = ({ count, subtotal }) => {
    badge.textContent = count > 99 ? '99+' : String(count);
    badge.hidden = count === 0;
    buttons.forEach((b) => b.setAttribute('aria-label', `Abrir sacola (${count} ${count === 1 ? 'item' : 'itens'})`));
    bar.hidden = count === 0;
    barCount.textContent = `${count} ${count === 1 ? 'item' : 'itens'} · Ver sacola`;
    barTotal.textContent = brl(subtotal);
  };
  update(getState());
  subscribe((state) => {
    update(state);
    badge.classList.remove('bump');
    void badge.offsetWidth;
    badge.classList.add('bump');
  });

  $$('[data-open-cart]').forEach((b) => b.addEventListener('click', () => openDrawer()));
}

function initReveal() {
  const items = $$('.reveal');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach((el) => io.observe(el));
}

function initLinks() {
  const contactUrl = whatsappUrl(`Olá, ${STORE.name}! Gostaria de tirar uma dúvida.`);
  $$('[data-whatsapp-contact]').forEach((a) => { a.href = contactUrl; });

  $$('[data-goto-category]').forEach((a) => a.addEventListener('click', () => selectCategory(a.dataset.gotoCategory)));
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
}

/** Suporta links diretos para produtos: #produto/naked-cake */
function handleDeepLink() {
  const match = location.hash.match(/^#produto\/([\w-]+)$/);
  if (!match) return;
  if (!openProduct(match[1])) {
    history.replaceState(null, '', location.pathname + location.search + '#cardapio');
  }
}

function boot() {
  initHeader();
  initCartIndicators();
  initProductModal({
    onAdded: (name) => toast(`${name} adicionado à sacola.`, { action: { label: 'Ver sacola', onClick: () => openDrawer() } }),
  });
  initDrawer();
  initMenu({ onOpenProduct: openProduct, onOpenCart: () => openDrawer() });
  initLinks();
  initReveal();
  handleDeepLink();
  window.addEventListener('hashchange', handleDeepLink);
}

boot();
