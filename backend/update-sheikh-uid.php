<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["success" => false, "error" => "Méthode non autorisée"]);
    exit;
}

$input = json_decode(file_get_contents("php://input"), true);

if (!$input || !isset($input['uid'], $input['email'])) {
    echo json_encode(["success" => false, "error" => "Données manquantes"]);
    exit;
}

$uid = $input['uid'];
$email = $input['email'];

// Configuration de la base de données
$host = 'localhost';
$dbname = 'sheikh_site'; // Remplacez par le nom de votre base de données
$username = 'root'; // Remplacez par votre nom d'utilisateur
$password = ''; // Remplacez par votre mot de passe

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Mettre à jour l'UID pour le Sheikh
    $updateStmt = $pdo->prepare("UPDATE users SET uid = :uid WHERE email = :email AND role = 'sheikh'");
    $updateStmt->execute(['uid' => $uid, 'email' => $email]);

    if ($updateStmt->rowCount() > 0) {
        echo json_encode([
            "success" => true,
            "message" => "UID du Sheikh mis à jour avec succès",
            "uid" => $uid,
            "email" => $email
        ]);
    } else {
        echo json_encode([
            "success" => false,
            "error" => "Aucun utilisateur Sheikh trouvé avec cet email"
        ]);
    }

} catch (PDOException $e) {
    echo json_encode([
        "success" => false,
        "error" => "Erreur de base de données: " . $e->getMessage()
    ]);
}
?>