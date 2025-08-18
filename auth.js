// auth.js
import { getDoc, setDoc, doc, collection, addDoc } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import { auth, db } from './firebase-init.js';
import {
    createUserWithEmailAndPassword,
    sendEmailVerification,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";


// 👉 Manejo de estado visual
function mostrarEstado(mensaje) {
  const estado = document.getElementById("registro-estado");
  if (estado) estado.textContent = mensaje;
}

// 👤 Registro de usuario con validación visual
document.getElementById("form-registro")?.addEventListener("submit", async function(e) {
  e.preventDefault();

  const usuario = document.getElementById("usuario").value.trim();
  const password = document.getElementById("password").value.trim();
  const confirmar = document.getElementById("confirmar-password").value.trim();
  const email = document.getElementById("email-registro").value.trim();

  if (!/^[a-zA-Z0-9_]{3,20}$/.test(usuario)) {
    return mostrarEstado("❌ Usuario inválido. Usá de 3 a 20 letras, números o guión bajo.");
}

  if (!/^\d{6}$/.test(password)) return mostrarEstado("❌ Contraseña debe tener 6 dígitos.");
  if (password !== confirmar) return mostrarEstado("❌ Las contraseñas no coinciden.");
  if (!/\S+@\S+\.\S+/.test(email)) return mostrarEstado("❌ Correo no válido.");

  try {
    const credenciales = await createUserWithEmailAndPassword(auth, email, password);
    await sendEmailVerification(credenciales.user);
    await setDoc(doc(db, "usuarios", credenciales.user.uid), {
    idUsuario: usuario
  });
    
    
    mostrarEstado("✅ Registro exitoso. Verificá tu correo antes de comprar.");

    document.getElementById("btn-comprar").disabled = true;
   

    
    mostrarEstado("✅ ¡Bienvenido a StitchCode!");
    
  } catch (err) {
    mostrarEstado("❌ Error al registrar.");
    console.error(err);
  }

const usuarioActivo = localStorage.getItem("usuarioActivo");
if (usuarioActivo) {
  const contenedor = document.getElementById("usuario-activo");
  if (contenedor) contenedor.textContent = `👤 Usuario activo: ${usuarioActivo}`;
}



});

// 💥 Validación visual en campo contraseña
document.getElementById("confirmar-password")?.addEventListener("input", function() {
  const original = document.getElementById("password").value;
  this.style.borderColor = (this.value && this.value !== original) ? "red" : "";
});

// 🔐 Activación condicional de botón Comprar
window.addEventListener("DOMContentLoaded", () => {
  onAuthStateChanged(auth, async (user) => {
    const btnComprar = document.getElementById("btn-comprar");
    console.log("🧵 Verificando usuario en DOMContentLoaded...");
    if (!user || !user.emailVerified) {
      console.log("⛔ Usuario no logueado o no verificado");
      if (btnComprar) btnComprar.style.display = "none";
      return;
    }
    console.log("✅ Usuario verificado, botón activado");
    if (btnComprar) {
      btnComprar.style.display = "block";
      btnComprar.disabled = false;
      btnComprar.classList.add("glitch-acceso-ok");
      setTimeout(() => btnComprar.classList.remove("glitch-acceso-ok"), 1200);
    }
          // 🔍 Obtener nombre de usuario desde Firestore
    try {
    const userDocRef = doc(db, "usuarios", user.uid);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {
      console.warn("⚠️ No se encontró el documento del usuario en Firestore. Creando uno nuevo...");
      await setDoc(userDocRef, {
        nombre: user.displayName || "Sin nombre",
        email: user.email
      });
    }

    const nombreUsuario = userDocSnap.data()?.idUsuario || user.displayName || "Usuario";
    localStorage.setItem("usuarioActivo", nombreUsuario);

    const saludo = document.getElementById("usuario-activo");
    if (saludo) saludo.textContent = `👤 Usuario activo: ${nombreUsuario}`;
  } catch (error) {
  console.error("🔥 Error al obtener o crear usuario en Firestore:", error);
  }
  });
});
export function obtenerUsuarioVerificado(callback) {
  onAuthStateChanged(auth, (user) => {
    if (user && user.emailVerified) {
      callback(user);
    } else {
      console.warn("⛔ Usuario no verificado o no logueado");
      mostrarEstado("⚠️ Iniciá sesión y verificá tu correo para continuar.");
    }
  });
}


  import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

document.getElementById("form-login")?.addEventListener("submit", async function(e) {
  e.preventDefault();

  const usuario = document.getElementById("usuario-login").value.trim();
  const password = document.getElementById("password-login").value.trim();

  try {
    // 🔐 Login con email (usando el campo usuario como email)
    const credenciales = await signInWithEmailAndPassword(auth, usuario, password);
    await credenciales.user.reload();
    await new Promise(resolve => setTimeout(resolve, 1000)); // Esperar 1 segundo
    if (!credenciales.user.emailVerified) {
      mostrarEstado("⚠️ Verificá tu correo antes de comprar.");
      return;
    }

    mostrarEstado("✅ Acceso exitoso. ¡Listo para comprar!");

    const btnComprar = document.getElementById("btn-comprar");
    if (btnComprar) {
      btnComprar.style.display = "block";
      btnComprar.disabled = false;
      btnComprar.classList.add("glitch-acceso-ok");
      setTimeout(() => btnComprar.classList.remove("glitch-acceso-ok"), 1200);
    }

  } catch (err) {
    mostrarEstado("❌ Error al ingresar.");
    console.error(err);
  }
});


window.addEventListener("DOMContentLoaded", () => {
  const usuarioActivo = localStorage.getItem("usuarioActivo");
  const contenedor = document.getElementById("usuario-activo");

  if (contenedor) {
    if (usuarioActivo) {
      contenedor.textContent = `👤 Usuario activo: ${usuarioActivo}`;
    } else {
      contenedor.textContent = ""; // 🔥 Limpia si no hay usuario
    }
  }
});


window.addEventListener("DOMContentLoaded", () => {
  onAuthStateChanged(auth, (user) => {
    const btnIngresar = document.querySelector("button[onclick*='login']");
    const btnRegistro = document.querySelector("button[onclick*='registro']");
    const formLogin = document.getElementById("form-login");
    const formRegistro = document.getElementById("form-registro");
    const saludo = document.getElementById("usuario-activo");
    const btnComprar = document.getElementById("btn-comprar");

    if (!btnIngresar) {
      console.warn("⚠️ Botón de ingreso no encontrado.");
      return;
    }

    if (user && user.emailVerified) {
      // 🔄 Cambiar botón a "Salir"
      btnIngresar.textContent = "Salir";
      btnIngresar.onclick = () => {
        signOut(auth).then(() => {
          localStorage.removeItem("usuarioActivo");
          if (saludo) saludo.textContent = "";
          if (btnComprar) btnComprar.style.display = "none";
          mostrarEstado("👋 Sesión cerrada con éxito.");

          // ✅ Restaurar botones
          btnIngresar.textContent = "Ingresar";
          btnIngresar.onclick = () => mostrarFormulario("login");
          if (btnRegistro) btnRegistro.style.display = "inline-block";
        });
      };

      // 🧼 Ocultar formularios y botón de registro
      if (formLogin) formLogin.style.display = "none";
      if (formRegistro) formRegistro.style.display = "none";
      if (btnRegistro) btnRegistro.style.display = "none";
      if (btnComprar) btnComprar.style.display = "inline-block";
    } else {
      // 🔄 Restaurar botones
      btnIngresar.textContent = "Ingresar";
      btnIngresar.onclick = () => mostrarFormulario("login");
      if (btnRegistro) btnRegistro.style.display = "inline-block";

      // 🧼 Ocultar formularios por defecto
      if (formLogin) formLogin.style.display = "none";
      if (formRegistro) formRegistro.style.display = "none";
      if (btnComprar) btnComprar.style.display = "none";
    }
  });
});




