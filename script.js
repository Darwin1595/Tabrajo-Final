

/* ------- Config ------- */
const API_PRODUCTS = 'https://fakestoreapi.com/products';
const API_LOGIN = 'https://fakestoreapi.com/auth/login';
const API_REGISTER = 'https://fakestoreapi.com/users';

/* ------- Utilidades ------- */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* ------- Objeto carrito ------- */
const carrito = {
  items: [],

  agregarItem(product) {
    const existing = this.items.find(i => i.id === product.id);
    if (existing) {
      existing.cantidad += 1;
    } else {
      this.items.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        customDescription: product.customDescription || '',
        cantidad: 1
      });
    }
  },

  quitarItem(productId) {
    this.items = this.items.filter(i => i.id !== productId);
  },

  cambiarCantidad(productId, nuevaCantidad) {
    const it = this.items.find(i => i.id === productId);
    if (!it) return;
    it.cantidad = Number(nuevaCantidad) || 0;
    if (it.cantidad <= 0) this.quitarItem(productId);
  },

  calcularTotal() {
    return this.items.reduce((acc, i) => acc + (Number(i.price) * Number(i.cantidad)), 0);
  },

  renderizarCarrito() {
    const $items = document.getElementById('carrito-items');
    $items.innerHTML = '';

    if (this.items.length === 0) {
      $items.innerHTML = '<p>El carrito está vacío.</p>';
    } else {
      this.items.forEach(it => {
        const div = document.createElement('div');
        div.className = 'carrito-item';
        div.innerHTML = `
          <img src="${it.image}" alt="${escapeHtml(it.title)}">
          <div class="meta">
            <div class="name">${escapeHtml(it.title)}</div>
            <div class="desc">${escapeHtml(it.customDescription)}</div>
            <div class="cantidad">
              <button class="btn-cantidad" data-op="dec" data-id="${it.id}">-</button>
              <span class="cantidad-valor">${it.cantidad}</span>
              <button class="btn-cantidad" data-op="inc" data-id="${it.id}">+</button>
            </div>
          </div>
          <div class="price">$${(it.price * it.cantidad).toFixed(2)}</div>
        `;
        $items.appendChild(div);
      });

      $items.querySelectorAll('.btn-cantidad').forEach(btn => {
        btn.addEventListener('click', () => {
          const op = btn.dataset.op;
          const id = Number(btn.dataset.id);
          const item = carrito.items.find(x => x.id === id);
          if (!item) return;
          if (op === 'inc') carrito.cambiarCantidad(id, item.cantidad + 1);
          else carrito.cambiarCantidad(id, item.cantidad - 1);
          carrito.renderizarCarrito();
          actualizarTotal();
        });
      });
    }

    actualizarTotal();
  }
};

/* ------- Actualizar total ------- */
function actualizarTotal() {
  const total = carrito.calcularTotal();
  const $total = document.getElementById('carrito-total');
  if ($total) $total.textContent = `Total: $${total.toFixed(2)}`;
}

/* ------- Cargar productos ------- */
async function cargarProductos() {
  const $catalogo = document.getElementById('catalogo-productos');
  try {
    const res = await fetch(API_PRODUCTS);
    if (!res.ok) throw new Error('Error al obtener productos');
    const productos = await res.json();
    renderProductos(productos);
  } catch (err) {
    console.error(err);
    if ($catalogo) $catalogo.innerHTML = '<p>Error cargando productos. Intenta de nuevo.</p>';
  }
}

/* ------- Renderizar productos ------- */
function renderProductos(productos) {
  const $catalogo = document.getElementById('catalogo-productos');
  if (!$catalogo) return;
  $catalogo.innerHTML = '';

  productos.forEach(p => {
    const titulo = traducirTitulo(p.title);
    const customDescription = generarDescripcion(p, titulo);

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.image}" alt="${escapeHtml(titulo)}">
      <div class="title">${escapeHtml(titulo)}</div>
      <div class="desc">${escapeHtml(customDescription)}</div>
      <div class="price">$${Number(p.price).toFixed(2)}</div>
      <button class="btn-add" data-id="${p.id}">Añadir al carrito</button>
    `;

    const btn = card.querySelector('.btn-add');
    btn.addEventListener('click', () => {
      const prodParaCarrito = {
        id: p.id,
        title: titulo,
        price: Number(p.price),
        image: p.image,
        customDescription
      };
      carrito.agregarItem(prodParaCarrito);
      carrito.renderizarCarrito();
    });

    $catalogo.appendChild(card);
  });
}

/* ------- Traducción  ------- */
function traducirTitulo(titulo) {
  const traducciones = {
    "T-Shirt": "Camiseta",
    "Jacket": "Chaqueta",
    "Bag": "Bolso",
    "Shoes": "Zapatos",
    "Watch": "Reloj",
    "Ring": "Anillo"
  };
  for (const key in traducciones) {
    if (titulo.includes(key)) {
      return titulo.replace(key, traducciones[key]);
    }
  }
  return titulo;
}

/* ------- Descripción personalizada ------- */
function generarDescripcion(p, titulo) {
  const categorias = {
    "men's clothing": 'Prenda cómoda y con estilo para el día a día.',
    "women's clothing": 'Pieza femenina y versátil, ideal para combinar.',
    "jewelery": 'Accesorio elegante que complementa cualquier look.',
    "electronics": 'Producto tecnológico con buena relación calidad-precio.'
  };
  const cat = p.category || '';
  const frase = categorias[cat] || 'Producto de excelente calidad y diseño moderno.';
  return `${titulo} — ${frase}`;
}

/* ------- Registro ------- */
async function registrar(usuario, password) {
  try {
    const res = await fetch(API_REGISTER, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        email: `${usuario}@example.com`,
        username: usuario,
        password: password,
        name: { firstname: usuario, lastname: 'Usuario' },
        address: { city: 'Bogotá', street: 'Calle 123', number: 5, zipcode: '111111' },
        phone: '3000000000'
      })
    });
    if (!res.ok) throw new Error('Error al registrar usuario');
    document.getElementById('login-status').textContent = 'Usuario registrado correctamente ✅';
  } catch (err) {
    console.error(err);
    document.getElementById('login-status').textContent = 'Error al registrarse';
  }
}


/* ------- Eventos ------- */
function inicializarEventos() {
  // Botón vaciar carrito
  const $vaciar = document.getElementById('vaciar-carrito');
  if ($vaciar) {
    $vaciar.style.cssText = `
      transition: all 0.3s ease;
      background-color: #d63031;
      color: #fff;
      border: none;
      padding: 10px 15px;
      border-radius: 8px;
      cursor: pointer;
      font-weight: bold;
      width: 100%;
    `;
    $vaciar.addEventListener('mouseenter', () => {
      $vaciar.style.backgroundColor = '#ff3b3b';
      $vaciar.style.transform = 'scale(1.05)';
    });
    $vaciar.addEventListener('mouseleave', () => {
      $vaciar.style.backgroundColor = '#d63031';
      $vaciar.style.transform = 'scale(1)';
    });
    $vaciar.addEventListener('click', () => {
      carrito.items = [];
      carrito.renderizarCarrito();
    });
  }

  // Formulario login / registro
  const $formLogin = document.getElementById('login-form');
  if ($formLogin) {
    $formLogin.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('username').value.trim();
      const p = document.getElementById('password').value.trim();
      if (!u || !p) {
        document.getElementById('login-status').textContent = 'Completa usuario y contraseña';
        return;
      }
      const modo = document.getElementById('modo').value;
      if (modo === 'login') login(u, p);
      else registrar(u, p);
    });
  }
}

/* ------- Inicio ------- */
window.addEventListener('DOMContentLoaded', () => {
  cargarProductos();
  carrito.renderizarCarrito();
  inicializarEventos();
});
