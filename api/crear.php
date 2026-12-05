<?php
  require 'conexion.php';
  header('Content-Type: application/json');

  $data = json_decode(file_get_contents("php://input"), true);

  if (empty($data['nombre']) || empty($data['precio']) || empty($data['stock']) || empty($data['tipo'])) {
      echo json_encode(["error" => "Datos incompletos"]);
      echo $data['nombre'];
      echo $data['precio'];
      echo $data['tipo'];
      echo $data['stock'];
      exit;
  }

  // Consulta preparada (evita inyección SQL)
  $stmt = $conexion->prepare("INSERT INTO flores VALUES (null, ?, ?, ?, ?)");
  $stmt->bind_param("sdis",$data['nombre'], $data['precio'], $data['stock'], $data['tipo']);
  $stmt->execute();

  echo json_encode(["ok" => true, "id" => $conexion->insert_id]);
?>