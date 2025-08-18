window.mostrarFormulario = function(tipo) {
  const registro = document.getElementById("form-registro");
  const login = document.getElementById("form-login");

  registro.style.display = "none";
  login.style.display = "none";

  if (tipo === "registro") registro.style.display = "block";
  if (tipo === "login") login.style.display = "block";
};
