// ── 1. IMPORTACIONES DE FIREBASE ──
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getFirestore, collection, getDocs, addDoc, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

// ── 2. CONFIGURACIÓN DE FIREBASE ──
const firebaseConfig = {
    apiKey: "AIzaSyCvv8lI6ufIMzgFhoXZBgyIBxrW4JqFPCs",
    authDomain: "pruebaapi-4c6e4.firebaseapp.com",
    projectId: "pruebaapi-4c6e4",
    storageBucket: "pruebaapi-4c6e4.firebasestorage.app",
    messagingSenderId: "155300465293",
    appId: "1:155300465293:web:fd1f88ab5f3623d7ad70c4",
    measurementId: "G-EKLX0QQ97Z"
};

// ── 3. INICIALIZACIÓN ──
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
// (Opcional) const analytics = getAnalytics(app); // si quieres métricas

// ── 4. REFERENCIAS AL DOM ──
const $form       = document.getElementById('formulario');
const $tabla      = document.getElementById('tabla');
const $id         = document.getElementById('id');
const $nombre     = document.getElementById('Nombre');
const $precio     = document.getElementById('Precio');
const $stock      = document.getElementById('Stock');
const $mensaje    = document.getElementById('mensaje');
const $tipo       = document.getElementById('Tipo');

// ── 5. HELPERS ──
function escapar(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
}

function mostrarMensaje(texto, tipo = 'ok') {
    if (!$mensaje) {
        console.warn('Elemento #mensaje no encontrado. Mensaje:', texto);
        return;
    }
    $mensaje.textContent = texto;
    $mensaje.className = 'msg ' + tipo;
    setTimeout(() => { $mensaje.className = 'msg'; }, 3000);
}

// ── 6. FUNCIONES CRUD CON FIRESTORE ──

// LISTAR (equivalente a GET)
async function cargarUsuarios() {
    try {
        const querySnapshot = await getDocs(collection(db, "flores"));
        const flores = [];
        querySnapshot.forEach((docSnap) => {
            flores.push({ id: docSnap.id, ...docSnap.data() });
        });

        $tabla.innerHTML = '';

        if (flores.length === 0) {
            $tabla.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#888">Sin usuarios</td></tr>`;
            return;
        }

        for (const f of flores) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${escapar(f.nombre)}</td>
                <td>${escapar(f.precio)}</td>
                <td>${escapar(f.stock)}</td>
                <td>${escapar(f.tipo)}</td>
                <td>
                    <button class="btn-editar btn-solid btn-styled theme-warning w-20">Editar</button>
                    <button class="btn-eliminar btn-solid btn-styled theme-danger w-20">Eliminar</button>
                </td>`;

            tr.querySelector('.btn-editar').addEventListener('click', () => editar(f));
            tr.querySelector('.btn-eliminar').addEventListener('click', () => eliminar(f.id));
            $tabla.appendChild(tr);
        }
    } catch (error) {
        console.error("Error al cargar:", error);
        mostrarMensaje('Error al cargar: ' + error.message, 'err');
    }
}

// CREAR / ACTUALIZAR (equivalente a POST / PUT)
async function guardar(evento) {
    evento.preventDefault();

    const datos = {
        nombre: $nombre.value.trim(),
        precio:  parseFloat($precio.value),
        stock: parseInt($stock.value),
        tipo:  $tipo.value.trim()
    };

    const id = $id.value; // En Firestore los IDs son strings

    try {
        if (id) {
            // Actualizar: usamos el ID del documento
            const docRef = doc(db, "flores", id);
            await updateDoc(docRef, datos);
            mostrarMensaje('Usuario actualizado ✅', 'ok');
        } else {
            // Crear: addDoc genera un ID automático
            await addDoc(collection(db, "flores"), datos);
            mostrarMensaje('Usuario creado ✅', 'ok');
        }

        $form.reset();
        $id.value = '';

        await cargarUsuarios();
    } catch (error) {
        console.error("Error al guardar:", error);
        mostrarMensaje('Error al guardar: ' + error.message, 'err');
    }
}

// EDITAR (cargar en formulario)
function editar(flor) {
    $id.value     = flor.id; // Guardamos el ID de Firestore
    $nombre.value = flor.nombre;
    $precio.value = flor.precio;
    $stock.value  = flor.stock;
    $tipo.value   = flor.tipo;
    $nombre.focus();
}

// ELIMINAR (equivalente a DELETE)
async function eliminar(id) {
    const result = await Swal.fire({
        title: "¿Estás seguro?",
        text: "¡No podrás revertir esto!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar"
    });

    if (!result.isConfirmed) return;

    try {
        await deleteDoc(doc(db, "flores", id));
        await Swal.fire({
            title: "¡Eliminado!",
            text: "El registro se ha eliminado.",
            icon: "success"
        });
        await cargarUsuarios();
    } catch (error) {
        console.error("Error al eliminar:", error);
        mostrarMensaje('Error al eliminar: ' + error.message, 'err');
    }
}

// ── 7. EVENTOS ──
$form.addEventListener('submit', guardar);

// ── 8. ARRANQUE ──
(async () => {
    await cargarUsuarios();
})();