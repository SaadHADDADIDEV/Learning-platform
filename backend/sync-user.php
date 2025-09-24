<?php
header("Access-Control-Allow-Origin: http://localhost:5175");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$input = json_decode(file_get_contents("php://input"), true);

$uid = $input['uid'] ?? null;
$email = $input['email'] ?? null;
$username = $input['name'] ?? "Utilisateur"; // 'name' comes from frontend, use it directly for insertion

if (!$uid || !$email) {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "uid/email requis"]);
    exit;
}

try {
    $pdo = new PDO("mysql:host=localhost;dbname=sheikh_site;charset=utf8mb4", "root", "");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Vérifie si utilisateur déjà existant
    $stmt = $pdo->prepare("SELECT * FROM users WHERE firebase_uid = ?");
    $stmt->execute([$uid]);
    $existing = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($existing) {
        // Retourner les infos de l'utilisateur existant
        echo json_encode([
            "success" => true,
            "message" => "Utilisateur synchronisé",
            "user" => [
                "id" => $existing['id'],
                "name" => $existing['username'], // <<< CHANGED THIS LINE: 'username' from DB becomes 'name' in JSON
                "email" => $existing['email'],
                "role" => $existing['role'],
                "status" => $existing['status']
            ]
        ]);
    } else {
        // Créer nouvel utilisateur avec statut "pending" par défaut
        $status = "pending";
        $role = "user";

        $insert = $pdo->prepare("INSERT INTO users (username, email, role, status, firebase_uid) VALUES (?, ?, ?, ?, ?)");
        $insert->execute([$username, $email, $role, $status, $uid]);

        // Récupérer l'utilisateur créé (optionnel, mais bon pour vérifier)
        $newUserId = $pdo->lastInsertId();

        echo json_encode([
            "success" => true,
            "message" => "Utilisateur créé avec succès",
            "user" => [
                "id" => $newUserId,
                "name" => $username, // <<< CHANGED THIS LINE: 'username' (from input) becomes 'name' in JSON
                "email" => $email,
                "role" => $role,
                "status" => $status
            ]
        ]);
    }
} catch (PDOException $e) {
    http_response_code(500); // Server error
    echo json_encode(["success" => false, "error" => $e->getMessage()]);
}
?>