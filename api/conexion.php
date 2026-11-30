<?php
  $servidor = "localhost";
  $usuario  = "root";
  $password = "";
  $baseDatos = "floristeria";

  // Crear conexión
  $conexion = mysqli_connect($servidor, $usuario, $password, $baseDatos);

  // Verificar conexión
  if (!$conexion) {
      die("Error de conexión: " . mysqli_connect_error());
  }
  

?>