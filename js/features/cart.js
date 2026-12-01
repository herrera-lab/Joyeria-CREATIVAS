import { state, setCart } from '../core/state.js';
import { getProductById } from './catalog.js';
import { isValidVariant } from '../config/variants.js';

export const MAX_QTY = 99;

function sameLine(a, b) {
  return a.id === b.id && (a.variant || '') === (b.variant || '');
}

// SEGURIDAD: el carrito se guarda en el navegador (localStorage) y cualquiera puede
// editarlo. Por eso nunca se confía en el precio, nombre o foto guardados: cada línea
// se reconstruye desde el catálogo oficial usando solo el id, y se descartan productos
// inexistentes, variantes inválidas y cantidades fuera de rango.
export function normalizeCart(lines) {
  if (!Array.isArray(lines)) return [];

  const cart = [];
  lines.forEach((line) => {
    const product = line && typeof line.id === 'string' ? getProductById(line.id) : null;
    if (!product) return;

    const variant = typeof line.variant === 'string' ? line.variant : '';
    if (!isValidVariant(product.category, variant)) return;

    const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(line.qty)) || 1));
    const normalized = {
      id: product.id,
      name: product.name,
      nameEn: product.name_en || product.name,
      image: product.image,
      price: product.price,
      category: product.category,
      variant,
      qty
    };

    const existing = cart.find((item) => sameLine(item, normalized));
    if (existing) {
      existing.qty = Math.min(MAX_QTY, existing.qty + qty);
    } else {
      cart.push(normalized);
    }
  });
  return cart;
}

export function addToCart(product, variant = '') {
  const cart = state.cart.map((item) => ({ ...item }));
  const line = { id: product.id, variant };
  const existing = cart.find((item) => sameLine(item, line));

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...line, qty: 1 });
  }

  setCart(normalizeCart(cart));
  return state.cart;
}

export function removeFromCart(id, variant = '') {
  const cart = state.cart.filter((item) => !(item.id === id && (item.variant || '') === variant));
  setCart(normalizeCart(cart));
  return state.cart;
}

export function setQty(id, variant, qty) {
  const cart = state.cart.map((item) =>
    item.id === id && (item.variant || '') === variant ? { ...item, qty } : item
  );
  setCart(normalizeCart(cart));
  return state.cart;
}

export function clearCart() {
  setCart([]);
}

export function getCartCount() {
  return state.cart.reduce((count, item) => count + item.qty, 0);
}

export function getCartTotal() {
  const hasVariablePrice = state.cart.some((item) => typeof item.price !== 'number' || !Number.isFinite(item.price));
  if (hasVariablePrice) return null;

  return state.cart.reduce((total, item) => total + item.price * item.qty, 0);
}
