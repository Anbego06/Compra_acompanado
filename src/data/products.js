/**
 * Catálogo de productos de prueba con precios en pesos chilenos (CLP).
 * Cada producto tiene un identificador `visualType` que renderiza una
 * ilustración SVG limpia y de alto contraste en `ProductVisual.jsx`,
 * garantizando carga instantánea sin depender de URLs externas.
 */

export const FAVORITES_PRODUCTS = [
  {
    id: 'leche-descremada',
    name: 'Leche descremada',
    detail: 'Caja de 1 litro',
    price: 1190,
    category: 'lacteos',
    visualType: 'milk',
  },
  {
    id: 'pan-de-molde',
    name: 'Pan de molde',
    detail: 'Bolsa de 600 g, blanco suave',
    price: 2290,
    category: 'lacteos',
    visualType: 'bread',
  },
  {
    id: 'manzanas-1kg',
    name: 'Manzanas 1kg',
    detail: 'Bolsa de 1 kilo, rojas frescas',
    price: 1890,
    category: 'frutas',
    visualType: 'apple',
  },
  {
    id: 'tallarines',
    name: 'Tallarines',
    detail: 'Paquete de 400 g, N° 5',
    price: 1090,
    category: 'despensa',
    visualType: 'pasta',
  },
];

export const AUTONOMOUS_CATALOG = [
  ...FAVORITES_PRODUCTS,
  {
    id: 'arroz-grado-1',
    name: 'Arroz grado 1',
    detail: 'Paquete de 1 kilo, grano largo',
    price: 1590,
    category: 'despensa',
    visualType: 'rice',
  },
  {
    id: 'huevos-docena',
    name: 'Huevos blancos',
    detail: 'Bandeja de 12 unidades',
    price: 3190,
    category: 'lacteos',
    visualType: 'eggs',
  },
];

/**
 * Cola de productos que simula los envíos en tiempo real desde la cámara del asistente ("picker").
 */
export const MIRROR_DEMO_QUEUE = [
  {
    id: 'yogurt-natural',
    name: 'Yogurt natural',
    detail: 'Pack de 4 unidades sin azúcar añadida',
    price: 1290,
    category: 'lacteos',
    visualType: 'yogurt',
  },
  {
    id: 'aceite-maravilla',
    name: 'Aceite maravilla',
    detail: 'Botella de 1 litro',
    price: 2490,
    category: 'despensa',
    visualType: 'oil',
  },
  {
    id: 'queso-laminado',
    name: 'Queso laminado',
    detail: 'Envase de 250 gramos, mantecoso',
    price: 2890,
    category: 'lacteos',
    visualType: 'cheese',
  },
  {
    id: 'tomates-1kg',
    name: 'Tomates maduros',
    detail: 'Bolsa de 1 kilo, seleccionados',
    price: 1790,
    category: 'frutas',
    visualType: 'tomato',
  },
  {
    id: 'te-negro',
    name: 'Té negro en bolsitas',
    detail: 'Caja de 100 bolsitas',
    price: 2590,
    category: 'despensa',
    visualType: 'tea',
  },
  FAVORITES_PRODUCTS[0],
];

/**
 * Catálogo completo para el modo "Compra Fácil (Sin cámara)" con pasillos claros.
 */
export const EASY_GUIDED_CATEGORIES = [
  { id: 'todos', label: 'Todos los productos' },
  { id: 'lacteos', label: 'Lácteos y Pan' },
  { id: 'frutas', label: 'Frutas y Verduras' },
  { id: 'despensa', label: 'Despensa' },
];

export const EASY_GUIDED_CATALOG = [
  ...AUTONOMOUS_CATALOG,
  {
    id: 'tomates-1kg',
    name: 'Tomates maduros',
    detail: 'Bolsa de 1 kilo, seleccionados',
    price: 1790,
    category: 'frutas',
    visualType: 'tomato',
  },
  {
    id: 'aceite-maravilla',
    name: 'Aceite maravilla',
    detail: 'Botella de 1 litro',
    price: 2490,
    category: 'despensa',
    visualType: 'oil',
  },
  {
    id: 'queso-laminado',
    name: 'Queso laminado',
    detail: 'Envase de 250 gramos, mantecoso',
    price: 2890,
    category: 'lacteos',
    visualType: 'cheese',
  },
  {
    id: 'te-negro',
    name: 'Té negro en bolsitas',
    detail: 'Caja de 100 bolsitas',
    price: 2590,
    category: 'despensa',
    visualType: 'tea',
  },
];

export const EXAMPLE_DELIVERY_PROFILE = {
  name: 'Rosa Morales Pérez',
  phone: '+56 9 8765 4321',
  address: 'Avenida Los Aromos 452, Providencia',
};
