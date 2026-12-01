// Opciones de talla / largo por categoría. Se usan en la ficha del producto y para
// validar el carrito: solo se aceptan variantes que existan en esta lista.
export const VARIANTS = {
  anillos: {
    label_es: 'Talla',
    label_en: 'Size',
    options: ['5', '6', '7', '8', '9']
  },
  collares: {
    label_es: 'Largo',
    label_en: 'Length',
    options_es: ['Corto (38 cm)', 'Mediano (44 cm)', 'Largo (50 cm)'],
    options_en: ['Short (38 cm)', 'Medium (44 cm)', 'Long (50 cm)']
  },
  cadenas: {
    label_es: 'Largo',
    label_en: 'Length',
    options_es: ['Corto (40 cm)', 'Mediano (48 cm)', 'Largo (55 cm)'],
    options_en: ['Short (40 cm)', 'Medium (48 cm)', 'Long (55 cm)']
  }
};

export function isValidVariant(categorySlug, variant) {
  if (!variant) return true;
  const config = VARIANTS[categorySlug];
  if (!config) return false;
  return [...(config.options || []), ...(config.options_es || []), ...(config.options_en || [])].includes(variant);
}
