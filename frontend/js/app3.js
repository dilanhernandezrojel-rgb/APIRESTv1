const API = 'https://apirestv1.atwebpages.com/api.php'; // ← PDO

// ── DOM ──
const $form       = document.getElementById('formulario');
const $tabla      = document.getElementById('tabla');
const $id         = document.getElementById('id');
const $nombre     = document.getElementById('Nombre');
const $precio     = document.getElementById('Precio');
const $stock      = document.getElementById('Stock');
const $mensaje    = document.getElementById('mensaje');
const $tipo       = document.getElementById('Tipo');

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

// ── Wrapper Axios ──
async function pedir(url, opciones = {}) {
    try {
        const res = await axios({
            url: url,
            method: opciones.method || 'GET',
            data: opciones.body ? JSON.parse(opciones.body) : undefined,
            headers: opciones.headers || {}
        });
        const data = res.data;
        if (data && data.error) throw new Error(data.error);
        return data;
    } catch (err) {
        if (err.response) throw new Error(`HTTP ${err.response.status}: ${err.response.statusText}`);
        throw new Error(err.message || 'Error de red');
    }
}

// ── LISTAR ──
async function cargarUsuarios() {
    try {
        const flores = await pedir(API);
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
    const metodo = id ? 'PUT' : 'POST';
    if (id) datos.id = Number(id);

    try {
        await pedir(API, {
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

// ── EDITAR ──
function editar(flor) {
    $id.value     = flor.idFlor;
    $nombre.value = flor.nombre;
    $precio.value  = flor.precio;
    $stock.value = flor.stock;
    $tipo.value = flor.tipo;
    $nombre.focus();
}

// ── ELIMINAR ──
async function eliminar(idFlor) {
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
        await pedir(API + '?id=' + idFlor, { method: 'DELETE' });
        await Swal.fire({
            title: "¡Eliminado!",
            text: "El registro se ha eliminado.",
            icon: "success"
        });
        await cargarUsuarios();
    } catch (err) {
        mostrarMensaje('Error al eliminar: ' + err.message, 'err');
    }
}

// ── EVENTOS ──
$form.addEventListener('submit', guardar);

// ── ARRANQUE ──
(async () => {
    await cargarUsuarios();
})();