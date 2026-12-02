const state = {
  token: localStorage.getItem('productos_token') || '',
  user: JSON.parse(localStorage.getItem('productos_user') || 'null'),
  editingId: null,
  lastProductId: null
};

const $ = (id) => document.getElementById(id);

function message(id, text, type = '') {
  const element = $(id);
  element.textContent = text;
  element.className = `message ${type}`;
}

async function api(url, options = {}) {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.mensaje || 'Ocurrió un error');
  }

  return data;
}

function showAuth(mode = 'login') {
  $('authView').classList.remove('hidden');
  $('dashboardView').classList.add('hidden');
  $('showLogin').classList.toggle('active', mode === 'login');
  $('showRegister').classList.toggle('active', mode === 'register');
  $('loginForm').classList.toggle('hidden', mode !== 'login');
  $('registerForm').classList.toggle('hidden', mode !== 'register');
}

function showDashboard() {
  $('authView').classList.add('hidden');
  $('dashboardView').classList.remove('hidden');
  $('sessionInfo').textContent = state.user?.email || 'Usuario conectado';
  $('welcomeName').textContent = `Hola, ${state.user?.nombre || 'usuario'}`;
  loadProducts();
}

function logout() {
  state.token = '';
  state.user = null;
  localStorage.removeItem('productos_token');
  localStorage.removeItem('productos_user');
  showAuth('login');
}

function resetProductForm() {
  state.editingId = null;
  $('productForm').reset();
  $('formTitle').textContent = 'Agregar producto';
  $('formTag').textContent = 'POST';
  $('submitProduct').textContent = 'Agregar producto';
  $('cancelEdit').classList.add('hidden');
}

function productCard(producto) {
  const image = producto.imagen
    ? `<img src="${producto.imagen}" alt="${producto.nombre}" />`
    : '◆';

  return `
    <article id="product-${producto._id}" class="product">
      <div class="product-image">${image}</div>
      <div class="product-body">
        <h3>${producto.nombre}</h3>
        <p>${producto.descripcion}</p>
        <div class="product-meta">
          <span class="price">$ ${Number(producto.precio).toLocaleString('es-AR')}</span>
          <span class="stock">Stock: ${producto.stock}</span>
        </div>
        <div class="product-actions">
          <button class="edit-button" data-id="${producto._id}">Editar</button>
          <button class="delete-button" data-id="${producto._id}">Eliminar</button>
        </div>
      </div>
    </article>
  `;
}

async function loadProducts(focusId = null) {
  try {
    const data = await api('/api/productos');

    $('productsGrid').innerHTML = data.productos.length
      ? data.productos.map(productCard).join('')
      : '<div class="empty-state">Todavía no hay productos cargados.</div>';

    document.querySelectorAll('.edit-button').forEach((button) => {
      button.addEventListener('click', () => {
        editProduct(button.dataset.id, data.productos);
      });
    });

    document.querySelectorAll('.delete-button').forEach((button) => {
      button.addEventListener('click', () => {
        deleteProduct(button.dataset.id);
      });
    });

    if (focusId) {
      focusProduct(focusId);
    }
  } catch (error) {
    if (error.message.includes('Token')) {
      logout();
    }

    $('productsGrid').innerHTML = `<div class="empty-state">${error.message}</div>`;
  }
}

function focusProduct(id) {
  const card = document.getElementById(`product-${id}`);

  if (!card) {
    return;
  }

  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  card.classList.add('focused');

  setTimeout(() => {
    card.classList.remove('focused');
  }, 2200);
}

function editProduct(id, products) {
  const product = products.find((item) => item._id === id);

  if (!product) {
    return;
  }

  state.editingId = id;
  $('formTitle').textContent = 'Actualizar producto';
  $('formTag').textContent = 'PATCH';
  $('submitProduct').textContent = 'Guardar cambios';
  $('cancelEdit').classList.remove('hidden');

  ['nombre', 'descripcion', 'precio', 'categoria', 'stock', 'imagen'].forEach((key) => {
    $(key).value = product[key] ?? '';
  });

  window.scrollTo({ top: 300, behavior: 'smooth' });
}

async function deleteProduct(id) {
  if (!confirm('¿Querés eliminar este producto?')) {
    return;
  }

  try {
    await api(`/api/productos/${id}`, { method: 'DELETE' });
    message('productMessage', 'Producto eliminado correctamente.', 'success');
    loadProducts();
  } catch (error) {
    message('productMessage', error.message, 'error');
  }
}

$('showLogin').addEventListener('click', () => showAuth('login'));
$('showRegister').addEventListener('click', () => showAuth('register'));
$('logoutButton').addEventListener('click', logout);
$('cancelEdit').addEventListener('click', resetProductForm);

$('viewProductsButton').addEventListener('click', () => {
  loadProducts();
  $('inventory').scrollIntoView({ behavior: 'smooth' });
});

$('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: $('loginEmail').value,
        password: $('loginPassword').value
      })
    });

    state.token = data.token;
    state.user = data.usuario;
    localStorage.setItem('productos_token', state.token);
    localStorage.setItem('productos_user', JSON.stringify(state.user));
    showDashboard();
  } catch (error) {
    message('loginMessage', 'Email o contraseña incorrectos.', 'error');
  }
});

$('registerForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    const data = await api('/api/auth/registro', {
      method: 'POST',
      body: JSON.stringify({
        nombre: $('registerName').value,
        email: $('registerEmail').value,
        password: $('registerPassword').value
      })
    });

    state.token = data.token;
    state.user = data.usuario;
    localStorage.setItem('productos_token', state.token);
    localStorage.setItem('productos_user', JSON.stringify(state.user));
    showDashboard();
  } catch (error) {
    message('registerMessage', error.message, 'error');
  }
});

$('productForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  const body = {
    nombre: $('nombre').value,
    descripcion: $('descripcion').value,
    precio: Number($('precio').value),
    categoria: $('categoria').value,
    stock: Number($('stock').value),
    imagen: $('imagen').value,
    activo: true
  };

  try {
    const url = state.editingId
      ? `/api/productos/${state.editingId}`
      : '/api/productos';

    const data = await api(url, {
      method: state.editingId ? 'PATCH' : 'POST',
      body: JSON.stringify(body)
    });

    state.lastProductId = data.producto._id;
    message(
      'productMessage',
      state.editingId
        ? 'Producto actualizado correctamente.'
        : 'Producto creado correctamente.',
      'success'
    );

    resetProductForm();
    loadProducts(state.lastProductId);
  } catch (error) {
    message('productMessage', error.message, 'error');
  }
});

if (state.token) {
  showDashboard();
} else {
  showAuth('login');
}
