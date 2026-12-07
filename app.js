// CONEXIÓN CON FIREBASE
import {
    auth,
    db,
    signInAnonymously,
    onAuthStateChanged,
    collection,
    addDoc,
    onSnapshot,
    doc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "./firebase.js";

// ELEMENTOS DE LA PÁGINA
const botonAgregar = document.getElementById("agregar-producto");
console.log("app.js está funcionando")
const listaProductos = document.getElementById("lista-productos");
const actividadReciente = document.getElementById("actividad-reciente");

// COLECCIONES DE FIREBASE
const productosRef = collection(db, "productos");
const actividadRef = collection(db, "actividad");

// EVITAR CONECTAR LOS LISTENERS DOS VECES
let escuchando = false;

// INICIAR SESIÓN AUTOMÁTICAMENTE
onAuthStateChanged(auth, async (usuario) => {

    if (!usuario) {
        try {
            await signInAnonymously(auth);
        } catch (error) {
            console.error("Error de autenticación:", error);
        }

        return;
    }

    if (escuchando) return;
    escuchando = true;

    console.log("Conectado a Firebase");

    // ESCUCHAR PRODUCTOS EN TIEMPO REAL
    onSnapshot(productosRef, (snapshot) => {

        listaProductos.innerHTML = "";

        if (snapshot.empty) {
            listaProductos.innerHTML =
                "<p>Aún no hay productos registrados.</p>";
            return;
        }

        snapshot.forEach((documento) => {

            const producto = documento.data();

            const tarjeta = document.createElement("div");
            tarjeta.className = "producto";

            const titulo = document.createElement("h3");
            titulo.textContent = producto.nombre;

            const existencia = document.createElement("div");
            existencia.className = "cantidad-producto";

            const numero = document.createElement("strong");
            numero.textContent = producto.cantidad;

            const etiqueta = document.createElement("span");
            etiqueta.textContent = "UNIDADES";

            existencia.append(numero, etiqueta);

            // BOTÓN EDITAR
            const botonEditar = document.createElement("button");
            botonEditar.className = "boton-icono boton-editar";
            botonEditar.textContent = "✎";
            botonEditar.title = "Editar producto";
            botonEditar.setAttribute("aria-label", "Editar producto");

            botonEditar.addEventListener("click", function () {

                const formularioEdicion = document.createElement("form");
                formularioEdicion.className = "formulario";

                formularioEdicion.innerHTML = `
                    <h3>Editar producto</h3>

                    <label>Nombre del producto</label>
                    <input
                        type="text"
                        id="nombre-edicion"
                        value="${producto.nombre.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}"
                        required
                    >

                    <label>Cantidad de unidades</label>
                    <input
                        type="number"
                        id="cantidad-edicion"
                        min="0"
                        step="1"
                        value="${producto.cantidad}"
                        required
                    >

                    <button type="submit">Guardar cambios</button>
                    <button type="button" id="cancelar-edicion">Cancelar</button>
                `;

                tarjeta.replaceChildren(formularioEdicion);

                // CANCELAR
                formularioEdicion.querySelector("#cancelar-edicion")
                    .addEventListener("click", function () {
                        tarjeta.replaceChildren(
                            titulo,
                            existencia,
                            botonEditar,
                            botonEliminar
                        );
                    });

                // GUARDAR CAMBIOS
                formularioEdicion.addEventListener("submit", async function (evento) {

                    evento.preventDefault();

                    const nombre = formularioEdicion
                        .querySelector("#nombre-edicion").value.trim();

                    const cantidadTexto = formularioEdicion
                        .querySelector("#cantidad-edicion").value;

                    const cantidad = Number(cantidadTexto);

                    if (
                        !nombre ||
                        cantidadTexto.trim() === "" ||
                        !Number.isInteger(cantidad) ||
                        cantidad < 0
                    ) {
                        alert("Introduce un nombre y una cantidad válidos.");
                        return;
                    }

                    try {

                        await updateDoc(doc(db, "productos", documento.id), {
                            nombre: nombre,
                            cantidad: cantidad
                        });

                        await addDoc(actividadRef, {
                            accion: "Modificaste",
                            nombre: nombre,
                            cantidad: cantidad,
                            fecha: serverTimestamp()
                        });

                    } catch (error) {
                        console.error("Error al editar:", error);
                        alert("No se pudo modificar el producto.");
                    }
                });

            });

            // BOTÓN ELIMINAR
            const botonEliminar = document.createElement("button");
            botonEliminar.className = "boton-icono boton-eliminar";
            botonEliminar.textContent = "✕";
            botonEliminar.title = "Eliminar producto";
            botonEliminar.setAttribute("aria-label", "Eliminar producto");

            botonEliminar.addEventListener("click", function () {

                const confirmacion = document.createElement("div");
                confirmacion.className = "confirmacion-eliminar";

                const tituloConfirmacion = document.createElement("h3");
                tituloConfirmacion.textContent = "Eliminar producto";

                const mensaje = document.createElement("p");
                mensaje.textContent =
                    `¿Estás seguro de que quieres eliminar "${producto.nombre}"?`;

                const botonConfirmar = document.createElement("button");
                botonConfirmar.type = "button";
                botonConfirmar.className = "boton-confirmar-eliminacion";
                botonConfirmar.textContent = "Eliminar producto";

                const botonCancelar = document.createElement("button");
                botonCancelar.type = "button";
                botonCancelar.className = "boton-cancelar-eliminacion";
                botonCancelar.textContent = "Cancelar";

                confirmacion.append(
                    tituloConfirmacion,
                    mensaje,
                    botonConfirmar,
                    botonCancelar
                );

                tarjeta.replaceChildren(confirmacion);

                // CANCELAR
                botonCancelar.addEventListener("click", function () {
                    tarjeta.replaceChildren(
                        titulo,
                        existencia,
                        botonEditar,
                        botonEliminar
                    );
                });

                // CONFIRMAR ELIMINACIÓN
                botonConfirmar.addEventListener("click", async function () {

                    botonConfirmar.disabled = true;
                    botonConfirmar.textContent = "Eliminando...";

                    try {

                        await deleteDoc(doc(db, "productos", documento.id));

                        await addDoc(actividadRef, {
                            accion: "Eliminaste",
                            nombre: producto.nombre,
                            cantidad: producto.cantidad,
                            fecha: serverTimestamp()
                        });

                    } catch (error) {
                        console.error("Error al eliminar:", error);
                        alert("No se pudo eliminar el producto.");

                        botonConfirmar.disabled = false;
                        botonConfirmar.textContent = "Eliminar producto";
                    }
                });

            });

            tarjeta.append(titulo, existencia, botonEditar, botonEliminar);
            listaProductos.appendChild(tarjeta);
        });
    });

    // ESCUCHAR ACTIVIDAD EN TIEMPO REAL
    onSnapshot(actividadRef, (snapshot) => {

        actividadReciente.innerHTML = "";

        if (snapshot.empty) {
            actividadReciente.innerHTML =
                "<p>Aún no hay movimientos registrados.</p>";
            return;
        }

        const movimientos = snapshot.docs.map(documento => ({
            ...documento.data(),
            id: documento.id
        }));

        movimientos.sort((a, b) =>
            (b.fecha?.toMillis() || 0) -
            (a.fecha?.toMillis() || 0)
        );

        // MOSTRAR MOVIMIENTOS
        function mostrarMovimientos(lista) {

            actividadReciente.innerHTML = "";

            lista.forEach((movimiento) => {

                const elemento = document.createElement("div");
                elemento.className = "movimiento";

                const icono = document.createElement("div");
                icono.className = "icono-movimiento";

                if (movimiento.accion === "Agregaste") {
                    icono.textContent = "+";
                    icono.classList.add("movimiento-agregado");
                } else if (movimiento.accion === "Modificaste") {
                    icono.textContent = "✎";
                    icono.classList.add("movimiento-modificado");
                } else if (movimiento.accion === "Eliminaste") {
                    icono.textContent = "×";
                    icono.classList.add("movimiento-eliminado");
                }

                const contenido = document.createElement("div");
                contenido.className = "contenido-movimiento";

                const titulo = document.createElement("strong");
                titulo.textContent =
                    `${movimiento.accion} ${movimiento.nombre}`;

                const cantidad = document.createElement("p");
                cantidad.textContent =
                    `${movimiento.cantidad} unidades`;

                const fecha = document.createElement("small");
                fecha.textContent = movimiento.fecha
                    ? movimiento.fecha.toDate().toLocaleString("es-MX")
                    : "Guardando fecha...";

                contenido.append(titulo, cantidad, fecha);
                elemento.append(icono, contenido);

                actividadReciente.appendChild(elemento);
            });
        }

        // MOSTRAR SOLO LOS ÚLTIMOS 5
        mostrarMovimientos(movimientos.slice(0, 5));

        // BOTÓN HISTORIAL COMPLETO
        if (movimientos.length > 5) {

            const botonHistorial = document.createElement("button");
            botonHistorial.className = "boton-historial";
            botonHistorial.textContent = "Ver historial completo";

            botonHistorial.addEventListener("click", function () {

                mostrarMovimientos(movimientos);

                const botonVolver = document.createElement("button");
                botonVolver.className = "boton-historial";
                botonVolver.textContent = "Volver a actividad reciente";

                botonVolver.addEventListener("click", function () {
                    mostrarMovimientos(movimientos.slice(0, 5));
                    actividadReciente.appendChild(botonHistorial);
                });

                actividadReciente.appendChild(botonVolver);
            });

            actividadReciente.appendChild(botonHistorial);
        }
    });
});

// MOSTRAR FORMULARIO
botonAgregar.addEventListener("click", function () {

    if (document.getElementById("formulario-producto")) {
        return;
    }

    const formulario = document.createElement("form");
    formulario.id = "formulario-producto";
    formulario.className = "formulario";

    formulario.innerHTML = `
        <h3>Nuevo producto</h3>

        <label for="nombre">Nombre del producto</label>
        <input type="text" id="nombre" required
            placeholder="Ej. Shampoo">

        <label for="cantidad">Cantidad de unidades</label>
        <input type="number" id="cantidad"
            min="0" step="1" value="1" required>

        <button type="submit">Guardar producto</button>
        <button type="button" id="cancelar">Cancelar</button>
    `;

    listaProductos.prepend(formulario);

    // CANCELAR
    document.getElementById("cancelar")
        .addEventListener("click", function () {
            formulario.remove();
        });

    // GUARDAR EN FIREBASE
    formulario.addEventListener("submit", async function (evento) {

        evento.preventDefault();

        const nombre = document.getElementById("nombre")
            .value.trim();

        const cantidad = Number(
            document.getElementById("cantidad").value
        );

        if (!nombre || !Number.isInteger(cantidad) || cantidad < 0) {
            return;
        }

        try {

            await addDoc(productosRef, {
                nombre: nombre,
                cantidad: cantidad,
                creado: serverTimestamp()
            });

            await addDoc(actividadRef, {
                accion: "Agregaste",
                nombre: nombre,
                cantidad: cantidad,
                fecha: serverTimestamp()
            });

            formulario.remove();
            botonAgregar.focus();

        } catch (error) {
            console.error("Error al guardar:", error);
            alert("No se pudo guardar el producto. Revisa tu conexión.");
        }
    });
});