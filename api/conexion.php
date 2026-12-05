<?php
header("Content-Type: application/json; charset=UTF-8");

// Permitir solicitudes desde tu interfaz Netlify
header("Access-Control-Allow-Origin: https://apirestv1.netlify.app/");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Responder a solicitudes CORS preliminares
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

$host = "fdb1032.awardspace.net";
$dbname = "4762770_floristeria";
$user = "4762770_floristeria";
$password = "underD255";

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $user,
        $password
    );

    $pdo->setAttribute(
        PDO::ATTR_ERRMODE,
        PDO::ERRMODE_EXCEPTION
    );

    if ($_SERVER["REQUEST_METHOD"] === "GET") {
        $consulta = $pdo->query(
            "SELECT idFlor, nombre, precio, stock, tipo
            FROM flores"
        );

        $productos = $consulta->fetchAll(
            PDO::FETCH_ASSOC
        );

        echo json_encode($productos);
    }

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "error" => "Error al conectar con la base de datos"
    ]);
}
?>