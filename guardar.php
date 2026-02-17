<?php
include "conexion.php";

$data = json_decode(file_get_contents("php://input"), true);

$conn->query("INSERT INTO grabaciones(nombre) VALUES('Melodia')");
$id = $conn->insert_id;

foreach($data as $nota){
    $tecla = $nota["nota"];
    $tiempo = $nota["tiempo"];

    $stmt = $conn->prepare("INSERT INTO notas(id_grabacion,tecla,tiempo) VALUES(?,?,?)");
    $stmt->bind_param("isi",$id,$tecla,$tiempo);
    $stmt->execute();
}

echo "Melodía guardada correctamente";
?>
