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

if (!isset($input['token'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Token manquant']);
    exit;
}

$token = $input['token'];
$client_id = '815077730757-n5gebuk0nlck5kcat442o2mr75qhghk1.apps.googleusercontent.com';

$response = file_get_contents("https://oauth2.googleapis.com/tokeninfo?id_token=$token");
if ($response === false) {
    http_response_code(500);
    echo json_encode(['error' => 'Échec de vérification du token']);
    exit;
}

$payload = json_decode($response, true);

if ($payload['aud'] !== $client_id) {
    http_response_code(401);
    echo json_encode(['error' => 'Token invalide']);
    exit;
}

$google_id = $payload['sub'];
$email = $payload['email'];
$name = $payload['name'] ?? explode('@', $email)[0];

// Connexion MySQL
$mysqli = new mysqli('localhost', 'root', '', 'sheikh_site');
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(['error' => 'Erreur de connexion DB']);
    exit;
}

// Vérifier si l'utilisateur existe
$stmt = $mysqli->prepare("SELECT id, username, email FROM users WHERE google_id = ?");
$stmt->bind_param('s', $google_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $user = $result->fetch_assoc();
    echo json_encode([
        'success' => true, 
        'message' => 'Utilisateur existant',
        'user_id' => (int)$user['id'],
        'user_info' => [
            'name' => $user['username'],
            'email' => $user['email']
        ]
    ]);
} else {
    $stmt = $mysqli->prepare("INSERT INTO users (username, email, role, status, google_id) VALUES (?, ?, 'user', 'approved', ?)");
    $stmt->bind_param('sss', $name, $email, $google_id);
    if ($stmt->execute()) {
        $new_user_id = $mysqli->insert_id;
        echo json_encode([
            'success' => true, 
            'message' => 'Utilisateur inscrit',
            'user_id' => $new_user_id,
            'user_info' => [
                'name' => $name,
                'email' => $email
            ]
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Erreur insertion DB']);
    }
}

$stmt->close();
$mysqli->close();
?>