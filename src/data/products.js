/**
 * Catálogo unificado de CompraPaso.
 * Los IDs numéricos ('1'..'30') coinciden exactamente con `public/shared-catalog.js`
 * para que cualquier producto escaneado desde la vista del asistente (`picker.html`)
 * se sincronice en tiempo real con la vista del adulto mayor sin diferencias.
 */

export const CATEGORIES = [
  { id: 'todos', label: 'Todos los productos' },
  { id: 'frutas', label: 'Frutas y Verduras' },
  { id: 'lacteos', label: 'Lácteos y Pan' },
  { id: 'despensa', label: 'Despensa' },
  { id: 'aseo', label: 'Aseo y Hogar' },
];

export const UNIFIED_PRODUCTS = [
  { id: '1', name: 'Manzanas rojas', detail: 'Bolsa de 1 kg', price: 1990, category: 'frutas', visualType: 'apple', emoji: '🍎', ean: '7801000000001' },
  { id: '2', name: 'Plátanos', detail: 'Racimo de 1 kg', price: 1490, category: 'frutas', visualType: 'banana', emoji: '🍌', ean: '7801000000002' },
  { id: '3', name: 'Tomates maduros', detail: 'Bolsa de 1 kg', price: 1890, category: 'frutas', visualType: 'tomato', emoji: '🍅', ean: '7801000000003' },
  { id: '4', name: 'Zanahorias', detail: 'Bolsa de 1 kg', price: 990, category: 'frutas', visualType: 'emoji', emoji: '🥕', ean: '7801000000004' },
  { id: '5', name: 'Paltas Hass', detail: '1 kg seleccionadas', price: 4990, category: 'frutas', visualType: 'emoji', emoji: '🥑', ean: '7801000000005' },
  { id: '6', name: 'Leche entera', detail: 'Caja de 1 litro', price: 1190, category: 'lacteos', visualType: 'milk', emoji: '🥛', ean: '7801000000006' },
  { id: '7', name: 'Huevos de campo', detail: 'Bandeja de 12 unidades', price: 3490, category: 'lacteos', visualType: 'eggs', emoji: '🥚', ean: '7801000000007' },
  { id: '8', name: 'Queso gauda laminado', detail: 'Envase de 250 gramos', price: 2790, category: 'lacteos', visualType: 'cheese', emoji: '🧀', ean: '7801000000008' },
  { id: '9', name: 'Yogurt natural', detail: 'Pote de 1 kg', price: 1890, category: 'lacteos', visualType: 'yogurt', emoji: '🍶', ean: '7801000000009' },
  { id: '10', name: 'Pan marraqueta', detail: 'Bolsa de 1 kg', price: 2190, category: 'lacteos', visualType: 'bread', emoji: '🥖', ean: '7801000000010' },
  { id: '11', name: 'Pan de molde integral', detail: 'Paquete familiar', price: 2490, category: 'lacteos', visualType: 'bread', emoji: '🍞', ean: '7801000000011' },
  { id: '12', name: 'Galletas de agua', detail: 'Paquete de 3', price: 1290, category: 'despensa', visualType: 'emoji', emoji: '🍪', ean: '7801000000012' },
  { id: '13', name: 'Pechuga de pollo', detail: 'Bandeja 1 kg', price: 5490, category: 'despensa', visualType: 'emoji', emoji: '🍗', ean: '7801000000013' },
  { id: '14', name: 'Carne molida', detail: 'Bandeja 500 g', price: 3990, category: 'despensa', visualType: 'emoji', emoji: '🥩', ean: '7801000000014' },
  { id: '15', name: 'Filete de merluza', detail: 'Bandeja 500 g', price: 4290, category: 'despensa', visualType: 'emoji', emoji: '🐟', ean: '7801000000015' },
  { id: '16', name: 'Arroz grado 1', detail: 'Bolsa de 1 kg', price: 1490, category: 'despensa', visualType: 'rice', emoji: '🍚', ean: '7801000000016' },
  { id: '17', name: 'Fideos espagueti', detail: 'Paquete 400 g', price: 990, category: 'despensa', visualType: 'pasta', emoji: '🍝', ean: '7801000000017' },
  { id: '18', name: 'Aceite de maravilla', detail: 'Botella de 1 litro', price: 2990, category: 'despensa', visualType: 'oil', emoji: '🫒', ean: '7801000000018' },
  { id: '19', name: 'Azúcar', detail: 'Bolsa de 1 kg', price: 1190, category: 'despensa', visualType: 'emoji', emoji: '🍬', ean: '7801000000019' },
  { id: '20', name: 'Lentejas', detail: 'Bolsa de 1 kg', price: 2190, category: 'despensa', visualType: 'emoji', emoji: '🫘', ean: '7801000000020' },
  { id: '21', name: 'Té en bolsitas', detail: 'Caja de 100 bolsitas', price: 2490, category: 'despensa', visualType: 'tea', emoji: '🍵', ean: '7801000000021' },
  { id: '22', name: 'Agua mineral sin gas', detail: 'Botella 2 litros', price: 990, category: 'despensa', visualType: 'emoji', emoji: '💧', ean: '7801000000022' },
  { id: '23', name: 'Jugo de naranja', detail: 'Caja de 1 litro', price: 1790, category: 'despensa', visualType: 'emoji', emoji: '🧃', ean: '7801000000023' },
  { id: '24', name: 'Café instantáneo', detail: 'Frasco 170 g', price: 4990, category: 'despensa', visualType: 'emoji', emoji: '☕', ean: '7801000000024' },
  { id: '25', name: 'Detergente líquido', detail: 'Botella de 1 litro', price: 3990, category: 'aseo', visualType: 'emoji', emoji: '🧴', ean: '7801000000025' },
  { id: '26', name: 'Papel higiénico', detail: 'Paquete de 12 rollos', price: 5490, category: 'aseo', visualType: 'emoji', emoji: '🧻', ean: '7801000000026' },
  { id: '27', name: 'Lavalozas', detail: 'Botella 750 ml', price: 1890, category: 'aseo', visualType: 'emoji', emoji: '🧽', ean: '7801000000027' },
  { id: '28', name: 'Jabón de tocador', detail: 'Pack de 3 jabones', price: 1990, category: 'aseo', visualType: 'emoji', emoji: '🧼', ean: '7801000000028' },
  { id: '29', name: 'Pasta de dientes', detail: 'Tubo 90 g', price: 1790, category: 'aseo', visualType: 'emoji', emoji: '🪥', ean: '7801000000029' },
  { id: '30', name: 'Shampoo suave', detail: 'Botella 400 ml', price: 3290, category: 'aseo', visualType: 'emoji', emoji: '🧴', ean: '7801000000030' },
];

export function findProductById(id) {
  return UNIFIED_PRODUCTS.find((p) => String(p.id) === String(id)) || null;
}

// 4 productos básicos chilenos de la compra anterior (Leche, Pan de molde, Manzanas, Fideos)
export const FAVORITES_PRODUCTS = ['6', '11', '1', '17'].map(findProductById).filter(Boolean);

// Selección principal amigable de 12 productos cotidianos para las vistas guiada y rápida
export const FEATURED_CATALOG = ['6', '10', '11', '1', '2', '3', '7', '8', '16', '17', '18', '21', '26', '27']
  .map(findProductById)
  .filter(Boolean);

// Cola de productos para practicar la Interfaz Espejo en modo videollamada
export const MIRROR_DEMO_QUEUE = ['9', '18', '8', '3', '21', '6']
  .map(findProductById)
  .filter(Boolean);

export const EXAMPLE_DELIVERY_PROFILE = {
  name: 'Rosa Morales Pérez',
  phone: '+56 9 8765 4321',
  address: 'Avenida Los Aromos 452, Providencia',
};
