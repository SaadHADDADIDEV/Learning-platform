<?php
// 🔐 Autorisations CORS
header("Access-Control-Allow-Origin: http://localhost:5175");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

// Prévol CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// 📥 Lecture des données JSON
$input = json_decode(file_get_contents("php://input"), true);
file_put_contents("php://stderr", print_r($input, true)); // pour debug

$uid = $input['uid'] ?? null;
$email = $input['email'] ?? null;
$username = $input['name'] ?? "Utilisateur";
$role = $input['role'] ?? "user"; // 👈 par défaut "user"

if (!$uid || !$email) {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "uid et email requis"]);
    exit;
}

try {
    // 🔌 Connexion à la base de données
    $pdo = new PDO("mysql:host=localhost;dbname=sheikh_site;charset=utf8mb4", "root", "");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // 🔎 Vérifie si utilisateur existe déjà
    $stmt = $pdo->prepare("SELECT id FROM users WHERE firebase_uid = ?");
    $stmt->execute([$uid]);
    $existing = $stmt->fetch();

    if ($existing) {
        // Récupère les infos utilisateur existant
        $stmt = $pdo->prepare("SELECT id, role, status FROM users WHERE firebase_uid = ?");
        $stmt->execute([$uid]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode([
            "success" => true,
            "message" => "Utilisateur déjà existant",
            "user" => $user
        ]);
    } else {
        $status = ($role === "admin" || $role === "sheikh") ? "approved" : "pending";

        // 📌 Insertion
        $insert = $pdo->prepare("
            INSERT INTO users (username, email, role, status, firebase_uid)
            VALUES (?, ?, ?, ?, ?)
        ");
        $insert->execute([$username, $email, $role, $status, $uid]);

        // 📤 Récupérer l'utilisateur inséré
        $stmt = $pdo->prepare("SELECT id, role, status FROM users WHERE firebase_uid = ?");
        $stmt->execute([$uid]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode([
            "success" => true,
            "message" => "Utilisateur ajouté avec succès",
            "user" => $user
        ]);
    }
} catch (PDOException $e) {
    echo json_encode(["success" => false, "error" => $e->getMessage()]);
}
