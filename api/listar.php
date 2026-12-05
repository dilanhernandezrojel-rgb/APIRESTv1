<?php
  require 'conexion.php';
  header('Content-Type: application/json');

  $resultado = $conexion->query("SELECT idFlor, nombre, precio, stock, tipo FROM flores");
  $flores = $resultado->fetch_all(MYSQLI_ASSOC);

  echo json_encode($flores);

  $conexion->close();
?>