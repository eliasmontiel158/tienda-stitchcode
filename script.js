import { db } from './firebase-init.js';
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { obtenerUsuarioVerificado } from './auth.js';

let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
let todosLosProductos = [];
let generoSeleccionado = "";
let productosYaCargados = false;

function cargarProductosUnaVez(ref) {
  if (productosYaCargados) return;
  productosYaCargados = true;

  // 🔽 Tu lógica de lectura desde Firestore
  cargarProductos(ref);
}


async function cargarProductos() {
  try {
    const snapshot = await getDocs(collection(db, "productos"));
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    console.log("📦 Productos cargados desde Firebase:", data);
    todosLosProductos = data;
    //mostrarProductos(data);
    actualizarCarrito();
    generarCarrusel(data);
    const btnComprar = document.getElementById("btn-comprar");

    onAuthStateChanged(auth, (user) => {
      if (btnComprar) {
        if (user && user.emailVerified) {
          btnComprar.style.display = "block";
          btnComprar.disabled = false;
        } else {
          btnComprar.style.display = "none";
        }
      }
    });

  } catch (error) {
    //console.error("❌ Error al cargar productos:", error);
  }
}

function generarCarrusel(productos) {
  // 👉 Carrusel dinámico con los primeros 3 productos
      const contenedorCarrusel = document.getElementById("slides-dinamicos");
      const productosAleatorios = [...todosLosProductos]

      .sort(() => Math.random() - 5)
      .filter((prod, index, self) =>
        index === self.findIndex(p => p.imagen === prod.imagen))
      
  
        // Agregamos las imágenes originales
      productosAleatorios.forEach(prod => {
        const img = document.createElement("img");
        img.src = prod.imagen;
        img.alt = prod.nombre;
        contenedorCarrusel.appendChild(img);
      });

      // 🔁 Duplicamos las mismas para lograr el efecto infinito
      productosAleatorios.forEach(prod => {
        const imgClone = document.createElement("img");
        imgClone.src = prod.imagen;
        imgClone.alt = prod.nombre + " (copia)";
        contenedorCarrusel.appendChild(imgClone);
      
      });
      }
    
function mostrarProductos(lista) {
  const contenedor = document.getElementById("productos");
  const fondoOscuro = document.getElementById("fondo-oscuro");
  contenedor.innerHTML = "";

  if (lista.length === 0) {
    fondoOscuro.style.display = "none"; // 👈 ocultar capa
    return;
  }

  fondoOscuro.style.display = "block"; // 👈 activar capa

  lista.forEach(p => {
    contenedor.innerHTML += `
      <div class="producto">
        <img src="${p.imagen}" alt="${p.nombre}">
        <h3 class="nombre-producto">${p.nombre}</h3>
        <p class="precio-producto">$${p.precio}</p>
        <button onclick="agregarAlCarrito(${p.id})">Agregar</button>
      </div>
    `;
  });
}

function filtrarProductos() {
  const texto = document.getElementById("busqueda").value.toLowerCase().trim();

  if (texto === "") {
    mostrarProductos([]); // 🧼 Limpia los productos cuando no hay búsqueda
    return;
  }

  const filtrados = todosLosProductos.filter(prod =>
  prod.nombre && prod.nombre.toLowerCase().includes(texto)
);


  mostrarProductos(filtrados);
}

function agregarAlCarrito(id) {
  const producto = todosLosProductos.find(p => p.id === id);
  carrito.push(producto);
  localStorage.setItem("carrito", JSON.stringify(carrito));
  actualizarCarrito();
}

function eliminarDelCarrito(index) {
  carrito.splice(index, 1);
  localStorage.setItem("carrito", JSON.stringify(carrito));
  actualizarCarrito();
}
//import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
function actualizarCarrito() {
  const contenedor = document.getElementById("carrito");
  const contador = document.getElementById("contador-carrito");
  const btnComprar = document.getElementById("btn-comprar");
  
  const panel = document.getElementById("carrito-panel");

  contenedor.innerHTML = "";

  if (carrito.length === 0) {
    panel.style.display = "block"; // 👈 Mostramos el panel primero

    contenedor.innerHTML = `<p id="mensaje-vacio">🛒 Carrito vacío</p>`; // 👈 Mostramos el mensaje

    btnComprar.style.display = "none";
    contador.textContent = `(0)`;

    // ⏱ Ocultamos el panel después de un segundo
    setTimeout(() => {
      panel.style.display = "none";
    }, 1000);
  } else {
    let total = 0;
    carrito.forEach((prod, index) => {
      total += Number(prod.precio);
      const div = document.createElement("div");
      div.innerHTML = `
        <img src="${prod.imagen}" alt="${prod.nombre}" style="width: 50px; height: 50px;">
        ${prod.nombre} - $${prod.precio}
        <button onclick="eliminarDelCarrito(${index})">Eliminar</button>
      `;
      contenedor.appendChild(div);
      
    });
    const totalDiv = document.createElement("div");
    totalDiv.innerHTML = `<p style="font-weight: bold;">🧮 Total: $${total}</p>`;
    contenedor.appendChild(totalDiv);
  }
    

    

    contador.textContent = `(${carrito.length})`;
   // ✅ Solo mostramos el botón si el usuario está verificado
   obtenerUsuarioVerificado((user) => {
      if (btnComprar) {
        if (user && carrito.length > 0) {
          btnComprar.style.display = "block";
          btnComprar.disabled = false;
          btnComprar.classList.add("glitch-acceso-ok");
          setTimeout(() => btnComprar.classList.remove("glitch-acceso-ok"), 1200);
        } else {
          btnComprar.style.display = "none";
        }
      }
    });

    panel.style.display = "block";
  }


function mostrarFormularioCompra() {
 // if (carrito.length === 0) {
   // alert("El carrito está vacío.");
    //return;
  //}
  const formulario = document.getElementById("formulario-compra");
  formulario.style.display = "block";
  formulario.scrollIntoView({ behavior: "smooth" });

  }

 // const formulario = document.getElementById("formulario-compra");
  //formulario.style.display = "block";
  //window.scrollTo({ top: formulario.offsetTop, behavior: "smooth" });


function enviarFormulario(event) {
  event.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const apellido = document.getElementById("apellido").value.trim();
  const direccion = document.getElementById("direccion").value.trim();
  const email = document.getElementById("email").value.trim();

  if (!nombre || !apellido || !direccion || !email) {
    alert("Por favor, completá todos los campos.");
    return;
  }

  alert(`¡Gracias por tu compra, ${nombre} ${apellido}!\nTe enviaremos la confirmación a: ${email}`);

  event.target.reset();
  document.getElementById("formulario-compra").style.display = "none";
  carrito = [];
  localStorage.removeItem("carrito");

  actualizarCarrito();
}

function toggleCarrito() {
  const panel = document.getElementById("carrito-panel");
      panel.style.display = (panel.style.display === "none" || panel.style.display === "") ? "block" : "none";
}
function filtrarporGenero(genero){
  generoSeleccionado = genero.toLowerCase();
  document.getElementById("cuerpo").className = `fondo-${generoSeleccionado}`;
  const categoriasContainer = document.getElementById("filtros-categorias");
  categoriasContainer.innerHTML = "";
  const categorias = ["remeras", "pantalones", "camisas", "camperas", "zapatos_y_zapatillas"];
  if (genero === "mujer") {
    categorias.push("vestidos");

  }
categorias.forEach(cat => {
    const btn = document.createElement("button");
    btn.textContent = cat.charAt(0).toUpperCase() + cat.slice(1).replace(/_/g, " ");
    btn.onclick = () => filtrarPorCategoria(cat);
    categoriasContainer.appendChild(btn);
//const productosFiltrados = productos.filter(p => p.genero === "mujer" && p.categoria === "zapatos");
});

  const filtrados = todosLosProductos.filter(p => p.genero.toLowerCase() === generoSeleccionado);
  mostrarProductos(filtrados);
}

function filtrarPorCategoria(categoria) {
  const fondoOscuro = document.getElementById("fondo-oscuro");
  const filtrados = todosLosProductos.filter(p => p.categoria === categoria);
  mostrarProductos(filtrados);

  fondoOscuro.style.display = filtrados.length > 0 ? "block" : "none";
}

function activarBotonComprar() {
  const btnComprar = document.getElementById("btn-comprar");
  if (btnComprar) {
    btnComprar.style.display = "block";
    btnComprar.disabled = false;
    btnComprar.classList.add("glitch-acceso-ok");
    setTimeout(() => btnComprar.classList.remove("glitch-acceso-ok"), 1200);
  }
}


//mujer
document.addEventListener("DOMContentLoaded", () => {
 
  cargarProductos();
  actualizarCarrito();
  const buscador = document.getElementById("busqueda");
  buscador.addEventListener("input", filtrarProductos); 
});
window.todosLosProductos = todosLosProductos;
window.actualizarCarrito = actualizarCarrito;
window.agregarAlCarrito = agregarAlCarrito;
window.eliminarDelCarrito = eliminarDelCarrito;
window.toggleCarrito = toggleCarrito;
window.mostrarFormularioCompra = mostrarFormularioCompra;
window.enviarFormulario = enviarFormulario;

window.addEventListener("DOMContentLoaded", () => {
  obtenerUsuarioVerificado((user) => {
    activarBotonComprar();
    const productosRef = collection(db, "productos");
    cargarProductosUnaVez(productosRef);
  });
});

window.addEventListener("DOMContentLoaded", () => {
  const usuarioActivo = localStorage.getItem("usuarioActivo");
  if (usuarioActivo) {
    const contenedor = document.getElementById("usuario-activo");
    if (contenedor) contenedor.textContent = `👤 Usuario activo: ${usuarioActivo}`;
  
  }
});











