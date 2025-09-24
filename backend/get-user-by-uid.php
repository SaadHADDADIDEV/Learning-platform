<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Méthode non autorisée']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['uid'])) {
    http_response_code(400);
    echo json_encode(['error' => 'UID manquant']);
    exit;
}

$uid = $input['uid'];

// Connexion à la base de données
$mysqli = new mysqli('localhost', 'root', '', 'sheikh_site');

if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur de connexion à la base de données']);
    exit;
}

// Vérifier si l'utilisateur existe et récupérer ses informations
$stmt = $mysqli->prepare("SELECT id, username, email, role, status FROM users WHERE firebase_uid = ?"); // Corrected column name
$stmt->bind_param('s', $uid);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $user = $result->fetch_assoc();

    // Return user information including status, even if pending
    echo json_encode([
        'success' => true,
        'user_id' => (int)$user['id'],
        'user_info' => [
            'name' => $user['username'],
            'email' => $user['email'],
            'role' => $user['role'],
            'status' => $user['status'] // IMPORTANT: Always return status
        ]
    ]);
} else {
    // User not found in database for this UID
    echo json_encode([
        'success' => false,
        'error' => 'Utilisateur non trouvé dans la base de données'
    ]);
}

$stmt->close();
$mysqli->close();
?>
