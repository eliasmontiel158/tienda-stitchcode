const usuario = localStorage.getItem("usuarioActivo");

if (!usuario) {
  alert("Acceso denegado. Iniciá sesión primero.");
  window.location.href = "login.html";
} else {
  document.getElementById("bienvenida").textContent = `¡Bienvenido, ${usuario}!`;
}

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("usuarioActivo");
  window.location.href = "login.html";
});
const carrito = JSON.parse(localStorage.getItem("carrito")) || [];
const tabla = document.getElementById("tabla-pedido");

if (carrito.length === 0) {
  tabla.innerHTML = "<p>🛒 No hay productos en el carrito.</p>";
} else {
  let total = 0;
  let html = `
    <table>
      <thead>
        <tr>
          <th>Producto</th>
          <th>Cantidad</th>
          <th>Talle</th>
          <th>Precio</th>
          <th>Subtotal</th>
        </tr>
      </thead>
      <tbody>
  `;

  carrito.forEach(prod => {
    const cantidad = prod.cantidad || 1;
    const subtotal = cantidad * Number(prod.precio);
    total += subtotal;

    html += `
      <tr>
        <td>${prod.nombre}</td>
        <td>${cantidad}</td>
        <td>${prod.talle || "-"}</td>
        <td>$${prod.precio}</td>
        <td>$${subtotal}</td>
      </tr>
    `;
  });

  html += `
      </tbody>
    </table>
    <h4>Total: $${total}</h4>
    <button id="confirmarPedido">Confirmar pedido</button>
    <button id="limpiarCarrito">Limpiar carrito</button>
  `;

  tabla.innerHTML = html;

  document.getElementById("limpiarCarrito").addEventListener("click", () => {
    localStorage.removeItem("carrito");
    location.reload();
  });

  document.getElementById("confirmarPedido").addEventListener("click", () => {
    alert("Pedido confirmado 🎉");
    // Aquí podrías guardar el pedido en Firestore si querés
  });
}

function renderTablaPedido() {
  const carrito = JSON.parse(localStorage.getItem("carrito")) || [];
  const tabla = document.getElementById("tabla-pedido");

  if (!tabla) return;

  if (carrito.length === 0) {
    tabla.innerHTML = "<p>🛒 No hay productos en el carrito.</p>";
    return;
  }

  let total = 0;
  let html = `
    <table>
      <thead>
        <tr>
          <th>Producto</th>
          <th>Cantidad</th>
          <th>Talle</th>
          <th>Precio</th>
          <th>Subtotal</th>
        </tr>
      </thead>
      <tbody>
  `;

  carrito.forEach(({ nombre, cantidad = 1, talle = "-", precio }) => {
    const subtotal = cantidad * Number(precio);
    total += subtotal;
    html += `
      <tr>
        <td>${nombre}</td>
        <td>${cantidad}</td>
        <td>${talle}</td>
        <td>$${precio}</td>
        <td>$${subtotal}</td>
      </tr>
    `;
  });

  html += `
      </tbody>
    </table>
    <h4>Total: $${total}</h4>
    <button id="confirmarPedido">Confirmar pedido</button>
    <button id="limpiarCarrito">Limpiar carrito</button>
  `;

  tabla.innerHTML = html;

  document.getElementById("limpiarCarrito").addEventListener("click", () => {
    localStorage.removeItem("carrito");
    renderTablaPedido(); // Recarga la tabla sin necesidad de recargar la página
  });

  document.getElementById("confirmarPedido").addEventListener("click", () => {
    guardarPedidoEnFirestore(carrito);
    alert("Pedido confirmado 🎉");
    // Aquí podrías guardar el pedido en Firestore si querés escalarlo
  });
}
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";

async function guardarPedidoEnFirestore(carrito) {
  const auth = getAuth();
  const user = auth.currentUser;
  const db = getFirestore();

  if (!user || carrito.length === 0) return;

  const total = carrito.reduce((acc, prod) => acc + prod.precio * (prod.cantidad || 1), 0);

  const pedido = {
    uid: user.uid,
    email: user.email,
    productos: carrito,
    total,
    timestamp: serverTimestamp(),
    estado: "pendiente"
  };

  try {
    await addDoc(collection(db, "pedidos"), pedido);
    alert("Pedido guardado en Firestore 🎉");
    localStorage.removeItem("carrito");
    renderTablaPedido(); // Recarga la tabla
  } catch (error) {
    console.error("Error al guardar el pedido:", error);
    alert("Hubo un problema al guardar el pedido.");
  }
}
import { getFirestore, collection, getDocs } from "firebase/firestore";

async function mostrarPedidos() {
  const db = getFirestore();
  const pedidosRef = collection(db, "pedidos");
  const snapshot = await getDocs(pedidosRef);
  const contenedor = document.getElementById("tabla-pedido");

  let html = "<h3>📦 Pedidos recibidos</h3>";

  snapshot.forEach(doc => {
    const pedido = doc.data();
    html += `
      <div class="pedido">
        <p><strong>Usuario:</strong> ${pedido.email}</p>
        <p><strong>Total:</strong> $${pedido.total}</p>
        <p><strong>Estado:</strong> ${pedido.estado}</p>
        <ul>
          ${pedido.productos.map(p => `<li>${p.nombre} x${p.cantidad || 1} - Talle ${p.talle || "-"}</li>`).join("")}
        </ul>
        <hr>
      </div>
    `;
  });

  contenedor.innerHTML = html;
}

window.addEventListener("DOMContentLoaded", mostrarPedidos);
