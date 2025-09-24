<?php
$HOST = 'localhost';
$DBNAME = 'sheikh_site';
$USERNAME = 'root';
$PASSWORD = '';

try {
    $pdo = new PDO("mysql:host=$HOST;dbname=$DBNAME;charset=utf8", $USERNAME, $PASSWORD);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    die("Erreur de connexion à la base de données: " . $e->getMessage());
}

