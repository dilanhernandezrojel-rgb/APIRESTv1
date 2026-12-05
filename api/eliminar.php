<?php
require 'conexion.php';
header('Content-Type: application/json');

$id = intval($_GET['id'] ?? 0);

if ($id <= 0) {
    echo json_encode(["error" => "ID inválido"]);
    exit;
}

$stmt = $conexion->prepare("DELETE FROM flores WHERE idFlor = ?");
$stmt->bind_param("i", $id);
$stmt->execute();

echo json_encode(["ok" => true, "filas_afectadas" => $stmt->affected_rows]);

$stmt->close();
$conexion->close();
?>