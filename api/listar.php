
<?php

require_once "conexion.php";

try {

    $resultado = $conexion->query(
        "SELECT idFlor, nombre, precio, stock, tipo
        FROM flores"
    );

    $flores = $resultado->fetch_all(MYSQLI_ASSOC);

    echo json_encode($flores);

    $conexion->close();

} catch (mysqli_sql_exception $e) {

    http_response_code(500);

    echo json_encode([
        "error" => "Error al consultar flores"
    ]);
}
