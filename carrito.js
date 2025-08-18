// Inicializa el carrito desde localStorage o vacío
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];



// Actualiza visualmente el carrito al cargar la página
document.addEventListener("DOMContentLoaded", () => {
  if (typeof actualizarCarrito === "function") {
    actualizarCarrito();
  }
});

// Guarda el carrito en localStorage después de cada cambio
function guardarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

// Agrega un producto al carrito
function agregarAlCarrito(id) {
  const producto = todosLosProductos.find(p => p.id === id);
  carrito.push(producto);
  guardarCarrito();
  actualizarCarrito();
}

// Elimina un producto según su posición en el carrito
function eliminarDelCarrito(index) {
  carrito.splice(index, 1);
  guardarCarrito();
  actualizarCarrito();
}
