/* SuperAmigo · Catálogo compartido con códigos de barras simulados (EAN-13) */
(function (global) {
  'use strict';

  const CATS = [
    { id: 'frutas', name: 'Frutas y Verduras', e: '🥬' },
    { id: 'lacteos', name: 'Lácteos y Huevos', e: '🥛' },
    { id: 'pan', name: 'Panadería', e: '🍞' },
    { id: 'carnes', name: 'Carnes y Pescados', e: '🍗' },
    { id: 'despensa', name: 'Despensa', e: '🍚' },
    { id: 'bebidas', name: 'Bebidas', e: '🧃' },
    { id: 'aseo', name: 'Aseo del Hogar', e: '🧼' },
    { id: 'cuidado', name: 'Cuidado Personal', e: '🪥' }
  ];

  const RAW_PRODUCTS = [
    { id: 1, cat: 'frutas', name: 'Manzanas rojas', unit: 'Bolsa de 1 kg', price: 1990, e: '🍎' },
    { id: 2, cat: 'frutas', name: 'Plátanos', unit: '1 kg', price: 1490, e: '🍌' },
    { id: 3, cat: 'frutas', name: 'Tomates', unit: '1 kg', price: 1890, e: '🍅' },
    { id: 4, cat: 'frutas', name: 'Zanahorias', unit: 'Bolsa de 1 kg', price: 990, e: '🥕' },
    { id: 5, cat: 'frutas', name: 'Paltas Hass', unit: '1 kg', price: 4990, e: '🥑' },
    { id: 6, cat: 'lacteos', name: 'Leche entera', unit: 'Caja de 1 litro', price: 1190, e: '🥛' },
    { id: 7, cat: 'lacteos', name: 'Huevos de campo', unit: 'Bandeja de 12', price: 3490, e: '🥚' },
    { id: 8, cat: 'lacteos', name: 'Queso gauda laminado', unit: '250 gramos', price: 2790, e: '🧀' },
    { id: 9, cat: 'lacteos', name: 'Yogurt natural', unit: 'Pote de 1 kg', price: 1890, e: '🍶' },
    { id: 10, cat: 'pan', name: 'Pan marraqueta', unit: '1 kg', price: 2190, e: '🥖' },
    { id: 11, cat: 'pan', name: 'Pan de molde integral', unit: 'Paquete', price: 2490, e: '🍞' },
    { id: 12, cat: 'pan', name: 'Galletas de agua', unit: 'Paquete de 3', price: 1290, e: '🍪' },
    { id: 13, cat: 'carnes', name: 'Pechuga de pollo', unit: 'Bandeja 1 kg', price: 5490, e: '🍗' },
    { id: 14, cat: 'carnes', name: 'Carne molida', unit: 'Bandeja 500 g', price: 3990, e: '🥩' },
    { id: 15, cat: 'carnes', name: 'Filete de merluza', unit: 'Bandeja 500 g', price: 4290, e: '🐟' },
    { id: 16, cat: 'despensa', name: 'Arroz grado 1', unit: 'Bolsa de 1 kg', price: 1490, e: '🍚' },
    { id: 17, cat: 'despensa', name: 'Fideos espagueti', unit: 'Paquete 400 g', price: 990, e: '🍝' },
    { id: 18, cat: 'despensa', name: 'Aceite de maravilla', unit: 'Botella 1 litro', price: 2990, e: '🫒' },
    { id: 19, cat: 'despensa', name: 'Azúcar', unit: 'Bolsa de 1 kg', price: 1190, e: '🍬' },
    { id: 20, cat: 'despensa', name: 'Lentejas', unit: 'Bolsa de 1 kg', price: 2190, e: '🫘' },
    { id: 21, cat: 'despensa', name: 'Té en bolsitas', unit: 'Caja de 100', price: 2490, e: '🍵' },
    { id: 22, cat: 'bebidas', name: 'Agua mineral sin gas', unit: 'Botella 2 litros', price: 990, e: '💧' },
    { id: 23, cat: 'bebidas', name: 'Jugo de naranja', unit: 'Caja de 1 litro', price: 1790, e: '🧃' },
    { id: 24, cat: 'bebidas', name: 'Café instantáneo', unit: 'Frasco 170 g', price: 4990, e: '☕' },
    { id: 25, cat: 'aseo', name: 'Detergente líquido', unit: 'Botella 1 litro', price: 3990, e: '🧴' },
    { id: 26, cat: 'aseo', name: 'Papel higiénico', unit: 'Paquete de 12', price: 5490, e: '🧻' },
    { id: 27, cat: 'aseo', name: 'Lavalozas', unit: 'Botella 750 ml', price: 1890, e: '🧽' },
    { id: 28, cat: 'cuidado', name: 'Jabón de tocador', unit: 'Pack de 3', price: 1990, e: '🧼' },
    { id: 29, cat: 'cuidado', name: 'Pasta de dientes', unit: 'Tubo 90 g', price: 1790, e: '🪥' },
    { id: 30, cat: 'cuidado', name: 'Shampoo suave', unit: 'Botella 400 ml', price: 3290, e: '🧴' }
  ];

  const PRODUCTS = RAW_PRODUCTS.map(p => ({
    ...p,
    ean: '780100000' + String(p.id).padStart(4, '0')
  }));

  const money = n => new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(n);

  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const byId = id => PRODUCTS.find(p => p.id === Number(id));
  const byEan = code => {
    const clean = String(code || '').replace(/\D/g, '');
    return PRODUCTS.find(p => p.ean === clean || String(p.id) === clean);
  };

  global.SuperCatalog = { CATS, PRODUCTS, money, norm, byId, byEan };
})(window);
