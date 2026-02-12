const STORAGE_KEY = 'carrito_vm';

let productos = []; // catálogo (viene del PHP)
let carrito = []; // carrito (localStorage)

document.addEventListener('DOMContentLoaded', () => {
  carrito = cargarCarrito();
  renderCarrito();
  renderTotal();

  cargarProductos();
});

/* =========================
   BACKEND: cargar productos
========================= */
async function cargarProductos() {
  try {
    const res = await fetch('php/todos_productos.php');
    if (!res.ok) throw new Error('Error HTTP ' + res.status);

    productos = await res.json();
    renderProductos(productos);
  } catch (err) {
    console.error('Error cargando productos:', err);
    const cont = document.querySelector('#items');
    if (cont) cont.innerHTML = '<p>Error al cargar los productos</p>';
  }
}

/* =========================
   RENDER: catálogo
========================= */
function renderProductos(lista) {
  const cont = document.querySelector('#items');
  if (!cont) return;

  cont.innerHTML = '';

  lista.forEach((p) => {
    const card = document.createElement('div');
    card.className = 'producto';

    // Ajusta si tu carpeta es distinta
    const rutaImg = `img/${p.foto}`;

    card.innerHTML = `
      <h3>${p.nombre}</h3>
      <img src="${rutaImg}" alt="${p.nombre}">
      <p class="precio">${Number(p.precio).toFixed(2)} €</p>

      <div class="acciones">
        <span class="cantidad" id="cant-${p.id}">0</span>
        <button class="btn-add" data-id="${p.id}">+</button>
      </div>
    `;

    cont.appendChild(card);
  });

  // Delegación de eventos: un solo listener para todos los +
  cont.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-add');
    if (!btn) return;

    const id = btn.dataset.id;
    addToCart(id);
  });

  // Sincroniza contadores visuales (0,1,2...) según el carrito
  actualizarContadoresCatalogo();
}

/* =========================
   CARRITO: lógica
========================= */
function addToCart(idProducto) {
  const prod = productos.find((p) => String(p.id) === String(idProducto));
  if (!prod) return;

  const item = carrito.find((x) => String(x.id) === String(idProducto));

  if (!item) {
    carrito.push({
      id: String(prod.id),
      nombre: prod.nombre,
      precio: Number(prod.precio),
      foto: prod.foto,
      cantidad: 1,
    });
  } else {
    item.cantidad += 1;
  }

  guardarCarrito();
  renderCarrito();
  renderTotal();
  actualizarContadoresCatalogo();
}

/* =========================
   RENDER: carrito
========================= */
function renderCarrito() {
  const ul = document.querySelector('#lista-carrito');
  if (!ul) return;

  ul.innerHTML = '';

  if (carrito.length === 0) {
    ul.innerHTML = '<li>Carrito vacío</li>';
    return;
  }

  carrito.forEach((item) => {
    const li = document.createElement('li');

    const subtotal = item.precio * item.cantidad;

    li.innerHTML = `
      <span>${item.nombre} x${item.cantidad} — ${subtotal.toFixed(2)} €</span>
      <button class="btn-remove" data-id="${item.id}">x</button>
    `;

    ul.appendChild(li);
  });

  // Delegación para borrar (x)
  ul.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-remove');
    if (!btn) return;

    removeFromCart(btn.dataset.id);
  });
}

function renderTotal() {
  const totalDiv = document.querySelector('#total');
  if (!totalDiv) return;

  const total = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0,
  );
  totalDiv.textContent = `${total.toFixed(2)} `;
}

/* =========================
   Eliminar del carrito
========================= */
function removeFromCart(idProducto) {
  carrito = carrito.filter((x) => String(x.id) !== String(idProducto));

  guardarCarrito();
  renderCarrito();
  renderTotal();
  actualizarContadoresCatalogo();
}

/* =========================
   Contadores del catálogo
========================= */
function actualizarContadoresCatalogo() {
  // pone el numerito de cada producto según el carrito
  productos.forEach((p) => {
    const span = document.querySelector(`#cant-${p.id}`);
    if (!span) return;

    const item = carrito.find((x) => String(x.id) === String(p.id));
    span.textContent = item ? item.cantidad : '0';
  });
}

/* =========================
   localStorage
========================= */
function guardarCarrito() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
}

function cargarCarrito() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
