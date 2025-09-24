<?php
require_once 'db.php'; // Assurez-vous que ce fichier initialise $pdo

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Ou spécifiez votre domaine exact
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method Not Allowed']);
    exit;
}

$video_id = $_GET['video_id'] ?? null;

if (!$video_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Missing video_id parameter']);
    exit;
}

try {
    // Récupérer les utilisateurs qui ont aimé cette vidéo
    $stmt = $pdo->prepare("
        SELECT u.id as user_id, u.username, u.email
        FROM video_likes vl
        JOIN users u ON vl.user_id = u.id
        WHERE vl.video_id = ?
    ");
    $stmt->execute([$video_id]);
    $likes = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'likes' => $likes
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error: ' . $e->getMessage()]);
}
?>