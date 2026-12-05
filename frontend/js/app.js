    const API = 'api/';

    // ── Referencias al DOM ──
    const $form       = document.getElementById('formulario');
    const $tabla      = document.getElementById('tabla');
    const $id         = document.getElementById('id');
    const $nombre     = document.getElementById('Nombre');
    const $precio     = document.getElementById('Precio');
    const $stock      = document.getElementById('Stock');
    const $mensaje    = document.getElementById('mensaje');
    const $tipo       = document.getElementById('Tipo');




async function cargarDB() {
    try {
        const respuesta = await fetch(
            "https://apirestv1.atwebpages.com/API/listar.php"
        );

        if (!respuesta.ok) {
            throw new Error(
                `Error HTTP: ${respuesta.status}`
            );
        }

        const flores = await respuesta.json();

        console.log(flores);

    } catch (error) {
        console.error(error);
    }
}

cargarDB();


    // ── Helpers ──
function escapar(str) {
    const div = document.createElement('div');
    div.textContent = str ?? '';
    return div.innerHTML;
}

function mostrarMensaje(texto, tipo = 'ok') {
    $mensaje.textContent = texto;
    $mensaje.className = 'msg ' + tipo;
    setTimeout(() => { $mensaje.className = 'msg'; }, 3000);
}

    /**
     * Wrapper de fetch con async/await.
     * Lanza error si la respuesta HTTP no es OK o si el backend devuelve { error }.
     */
async function pedir(opciones = {}) {
    const res = await fetch("https://apirestv1.atwebpages.com/API/conexion.php", opciones);
    if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }
    const data = await res.json();
    if (data && data.error) {
        throw new Error(data.error);
    }
        return data;
}

// ── LISTAR ──
async function cargarUsuarios() {
    try {
        const flores = await pedir(API + 'listar.php');
        $tabla.innerHTML = '';

            if (flores.length === 0) {
            $tabla.innerHTML = `<tr><td colspan="4" style="text-align:center;color:#888">Sin usuarios</td></tr>`;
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

            // Listeners programáticos (mejor que onclick inline)
            tr.querySelector('.btn-editar').addEventListener('click', () => editar(f));
            tr.querySelector('.btn-eliminar').addEventListener('click', () => eliminar(f.idFlor));

            $tabla.appendChild(tr);
            }
        } catch (err) {
            mostrarMensaje('Error al cargar: ' + err.message, 'err');
        }
}

        // ── CREAR / ACTUALIZAR ──
async function guardar(evento) {
    evento.preventDefault();

    const datos = {
        nombre: $nombre.value.trim(),
        precio:  parseFloat($precio.value),
        stock: parseInt($stock.value),
        tipo:  $tipo.value.trim()
    };

    const id = parseInt($id.value);
    const url    = id ? API + 'actualizar.php' : API + 'crear.php';
    const metodo = id ? 'PUT' : 'POST';
    if (id) datos.id = Number(id);

    try {
        await pedir(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
        });

    mostrarMensaje(id ? 'Usuario actualizado ✅' : 'Usuario creado ✅', 'ok');

    $form.reset();
    $id.value = '';

    await cargarUsuarios();
    } catch (err) {
            mostrarMensaje('Error al guardar: ' + err.message, 'err');
    }
}

// ── EDITAR (cargar en formulario) ──
function editar(flor) {
    $id.value     = flor.idFlor;
    console.log($id.value)
    $nombre.value = flor.nombre;
    $precio.value  = flor.precio;
    $stock.value = flor.stock;
    $tipo.value = flor.tipo;
    $nombre.focus();
    
}

// ── ELIMINAR ──
async function eliminar(idFlor) {
    console.log('ID recibido:', idFlor, typeof idFlor);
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
        await pedir(API + 'eliminar.php?id=' + idFlor, { method: 'DELETE' });
        await Swal.fire({
        title: "¡Eliminado!",
        text: "El registro se ha eliminado.",
        icon: "success"
        });
        await cargarUsuarios();   // refresca la tabla
    } catch (err) {
        mostrarMensaje('Error al eliminar: ' + err.message, 'err');
    }
}

        // ── Eventos ──
$form.addEventListener('submit', guardar);

        // ── Arranque ──
(async () => {
    await cargarUsuarios();
})();
