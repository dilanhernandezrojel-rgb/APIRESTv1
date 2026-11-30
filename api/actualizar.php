<?php
  require 'conexion.php';
  header('Content-Type: application/json');

  $data = json_decode(file_get_contents("php://input"), true);

  if (empty($data['id']) || empty($data['nombre']) || empty($data['precio']) || empty($data['stock']) || empty($data['id'])) {
      echo json_encode(["error" => "Datos incompletos"]);
      exit;
  }

  $stmt = $conexion->prepare("UPDATE flores SET nombre = ?, precio = ?, stock = ?, tipo = ? WHERE idFlor = ?");
  $stmt->bind_param("sdisi",$data['nombre'], $data['precio'], $data['stock'], $data['tipo'], $data['id']);
  $stmt->execute();

  echo json_encode(["ok" => true, "filas_afectadas" => $stmt->affected_rows]);

  $stmt->close();
  $conexion->close();
?>