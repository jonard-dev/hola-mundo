/* ==========================================================
   script.js
   Práctica Unidad V: Calculadora de calificaciones

   Qué hace:
   1. Lee el nombre y las tres calificaciones.
   2. Valida los datos (nombre, que sean números, rango 0 a 100).
   3. Calcula el promedio y determina si aprueba o reprueba.
   4. Muestra el resultado (o los errores) dentro de la página.
   ========================================================== */

"use strict";

/* ----------------------------------------------------------
   1. CONSTANTES (valores que no cambian)
   ---------------------------------------------------------- */
const NOTA_MINIMA = 0; // calificación más baja permitida
const NOTA_MAXIMA = 100; // calificación más alta permitida
const NOTA_APROBAR = 70; // promedio mínimo para aprobar

const LIMITE_HISTORIAL = 5; // NUEVO: cuántos cálculos recuerda el historial

// Lista donde se guardan los cálculos de esta sesión
const historial = [];

/* ----------------------------------------------------------
   2. ELEMENTOS DE LA PÁGINA (DOM)
   ---------------------------------------------------------- */
const campoNombre = document.getElementById("nombre");
const campoNota1 = document.getElementById("nota1");
const campoNota2 = document.getElementById("nota2");
const campoNota3 = document.getElementById("nota3");
const botonCalcular = document.getElementById("btn-calcular");
const botonLimpiar = document.getElementById("btn-limpiar");

const mensajeInicial = document.getElementById("mensaje-inicial");
const bloqueErrores = document.getElementById("bloque-errores");
const listaErrores = document.getElementById("lista-errores");
const bloqueResultado = document.getElementById("bloque-resultado");
const resNombre = document.getElementById("res-nombre");
const resNotas = document.getElementById("res-notas");
const resPromedio = document.getElementById("res-promedio");
const resEstado = document.getElementById("res-estado");
// Funciones extra
const barraRelleno = document.getElementById("barra-relleno");
const resMensaje = document.getElementById("res-mensaje");
const resDiferencia = document.getElementById("res-diferencia");
const resMejor = document.getElementById("res-mejor");
const resMenor = document.getElementById("res-menor");
const bloqueHistorial = document.getElementById("historial");
const listaHistorial = document.getElementById("lista-historial");
const botonBorrarHistorial = document.getElementById("btn-borrar-historial");

/* ----------------------------------------------------------
   3. FUNCIONES DE CÁLCULO
   ---------------------------------------------------------- */

// Calcula el promedio de las tres calificaciones (operadores aritméticos).
// Se redondea a 2 decimales para que lo que se muestra y lo que se
// compara con 70 sea exactamente el mismo número.
function calcularPromedio(nota1, nota2, nota3) {
  const suma = nota1 + nota2 + nota3;
  const promedio = suma / 3;
  return Math.round(promedio * 100) / 100;
}

// Determina la condición académica según el promedio.
function determinarEstado(promedio) {
  if (promedio >= NOTA_APROBAR) {
    return "Aprobado";
  } else {
    return "Reprobado";
  }
}

// Mensaje según el promedio del muchacho/a (if / else if)
function obtenerMensaje(promedio) {
  if (promedio >= 90) {
    return "¡Excelente trabajo! Nivel sobresaliente.";
  } else if (promedio >= 80) {
    return "Muy bien, sigue así.";
  } else if (promedio >= NOTA_APROBAR) {
    return "Aprobado: buen resultado, todavía se puede mejorar.";
  } else if (promedio >= 50) {
    return "Está cerca. Con más práctica puede lograrlo.";
  } else {
    return "Necesita reforzar los temas y pedir apoyo.";
  }
}

// NUEVO: cuántos puntos sobran o faltan respecto a 70
function describirDiferencia(promedio) {
  const diferencia = Math.round(Math.abs(promedio - NOTA_APROBAR) * 100) / 100;

  if (promedio >= NOTA_APROBAR) {
    if (diferencia === 0) {
      return "Justo en la nota mínima para aprobar.";
    }
    return "Supera la nota mínima por " + diferencia.toFixed(2) + " puntos.";
  } else {
    return "Le faltan " + diferencia.toFixed(2) + " puntos para aprobar.";
  }
}

/* ----------------------------------------------------------
   4. VALIDACIÓN
   ---------------------------------------------------------- */

// Revisa una calificación. Si hay un problema, agrega un mensaje a la
// lista de errores y marca el campo en rojo. Devuelve el número, o NaN
// si no es válido.
function validarCalificacion(campo, ordinal, errores) {
  // Se acepta coma decimal (85,5) cambiándola por punto
  const texto = campo.value.trim().replace(",", ".");

  // 1) ¿Está vacío? (hay que revisarlo primero: Number("") daría 0)
  if (texto === "") {
    errores.push("Escribe la " + ordinal + " calificación.");
    campo.classList.add("campo-error");
    return NaN;
  }

  // 2) ¿Es un número?
  const numero = Number(texto);
  if (isNaN(numero)) {
    errores.push("La " + ordinal + " calificación debe ser un número.");
    campo.classList.add("campo-error");
    return NaN;
  }

  // 3) ¿Está entre 0 y 100?
  if (numero < NOTA_MINIMA || numero > NOTA_MAXIMA) {
    errores.push(
      "La " +
        ordinal +
        " calificación debe estar entre " +
        NOTA_MINIMA +
        " y " +
        NOTA_MAXIMA +
        ".",
    );
    campo.classList.add("campo-error");
    return NaN;
  }

  return numero;
}

/* ----------------------------------------------------------
   5. MOSTRAR INFORMACIÓN EN LA PÁGINA (DOM)
   ---------------------------------------------------------- */

// Oculta todo y quita las marcas rojas antes de un nuevo cálculo
function reiniciarResultados() {
  mensajeInicial.hidden = true;
  bloqueErrores.hidden = true;
  bloqueResultado.hidden = true;
  listaErrores.textContent = "";

  const campos = [campoNombre, campoNota1, campoNota2, campoNota3];
  for (const campo of campos) {
    campo.classList.remove("campo-error");
  }
}

function mostrarErrores(errores) {
  for (const mensaje of errores) {
    const elemento = document.createElement("li");
    elemento.textContent = mensaje;
    listaErrores.appendChild(elemento);
  }
  bloqueErrores.hidden = false;
}

function mostrarResultado(nombre, notas, promedio, estado) {
  // La clase de color depende del estado
  let clase;
  if (estado === "Aprobado") {
    clase = "aprobado";
  } else {
    clase = "reprobado";
  }

  resNombre.textContent = nombre;
  resNotas.textContent = notas.join(" | ");
  resPromedio.textContent = promedio.toFixed(2);
  resEstado.textContent = estado;
  resPromedio.className = clase;
  resEstado.className = clase;

  // Análisis del resultado
  resMensaje.textContent = obtenerMensaje(promedio);
  resDiferencia.textContent = describirDiferencia(promedio);
  resMejor.textContent = Math.max(notas[0], notas[1], notas[2]);
  resMenor.textContent = Math.min(notas[0], notas[1], notas[2]);

  // Barra de progreso (empieza en 0 y crece hasta el promedio)
  barraRelleno.className = "barra-relleno " + clase;
  barraRelleno.style.width = "0%";
  bloqueResultado.hidden = false;
  setTimeout(function () {
    barraRelleno.style.width = promedio + "%";
  }, 50);
}

// Guarda un cálculo en el historial y lo muestra
function agregarAlHistorial(nombre, promedio, estado) {
  historial.unshift({ nombre: nombre, promedio: promedio, estado: estado });

  // Si hay más de 5, se elimina el más antiguo
  if (historial.length > LIMITE_HISTORIAL) {
    historial.pop();
  }
  pintarHistorial();
}

// Dibuja la lista del historial en la página
function pintarHistorial() {
  listaHistorial.textContent = "";

  for (const registro of historial) {
    const elemento = document.createElement("li");
    elemento.textContent =
      registro.nombre +
      ": " +
      registro.promedio.toFixed(2) +
      " (" +
      registro.estado +
      ")";
    if (registro.estado === "Aprobado") {
      elemento.className = "aprobado";
    } else {
      elemento.className = "reprobado";
    }
    listaHistorial.appendChild(elemento);
  }

  bloqueHistorial.hidden = historial.length === 0;
}

/* ----------------------------------------------------------
   6. FUNCIÓN PRINCIPAL (se ejecuta al presionar "Calcular")
   ---------------------------------------------------------- */
function procesarCalculo() {
  reiniciarResultados();

  const errores = [];

  // Variables con los datos del estudiante
  let nombreEstudiante = campoNombre.value.trim();
  let calificacion1;
  let calificacion2;
  let calificacion3;
  let promedioFinal;
  let estadoAcademico;

  // Validar el nombre
  if (nombreEstudiante === "") {
    errores.push("Escribe el nombre del estudiante.");
    campoNombre.classList.add("campo-error");
  }

  // Validar las tres calificaciones
  calificacion1 = validarCalificacion(campoNota1, "primera", errores);
  calificacion2 = validarCalificacion(campoNota2, "segunda", errores);
  calificacion3 = validarCalificacion(campoNota3, "tercera", errores);

  // Si hay errores, se muestran y NO se calcula nada
  if (errores.length > 0) {
    mostrarErrores(errores);
    return;
  }

  // Datos correctos: calcular y mostrar
  promedioFinal = calcularPromedio(calificacion1, calificacion2, calificacion3);
  estadoAcademico = determinarEstado(promedioFinal);

  mostrarResultado(
    nombreEstudiante,
    [calificacion1, calificacion2, calificacion3],
    promedioFinal,
    estadoAcademico,
  );

  // Guardar este cálculo en el historial
  agregarAlHistorial(nombreEstudiante, promedioFinal, estadoAcademico);
}

// Deja la página como al principio
function limpiarTodo() {
  campoNombre.value = "";
  campoNota1.value = "";
  campoNota2.value = "";
  campoNota3.value = "";
  reiniciarResultados();
  mensajeInicial.hidden = false;
  campoNombre.focus();
}

/* ----------------------------------------------------------
   7. EVENTOS
   ---------------------------------------------------------- */
botonCalcular.addEventListener("click", procesarCalculo);
botonLimpiar.addEventListener("click", limpiarTodo);

// Borrar el historial
botonBorrarHistorial.addEventListener("click", function () {
  historial.length = 0; // vacía el arreglo
  pintarHistorial();
});

// Presionar Enter en cualquier campo también calcula
const camposEntrada = [campoNombre, campoNota1, campoNota2, campoNota3];
for (const campo of camposEntrada) {
  campo.addEventListener("keydown", function (evento) {
    if (evento.key === "Enter") {
      procesarCalculo();
    }
  });
}
