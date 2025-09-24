<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
require_once 'db.php'; // Assurez-vous que ce fichier initialise $pdo

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Ou spécifiez votre domaine exact, ex: http://localhost:5175
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405); // Utilise le code de statut HTTP 405
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$video_id = $input['video_id'] ?? null;
$user_id = $input['user_id'] ?? null;
$comment_text = $input['comment_text'] ?? null; // <-- CORRECTION ICI : Attend 'comment_text'

if (!$video_id || !$user_id || !$comment_text) { // Vérifie $comment_text
    http_response_code(400); // Utilise le code de statut HTTP 400
    echo json_encode(['success' => false, 'error' => 'Missing required parameters (video_id, user_id, or comment_text)']);
    exit;
}

try {
    // 1. Insérer le nouveau commentaire
    $insert_stmt = $pdo->prepare("INSERT INTO video_comments (video_id, user_id, comment) VALUES (?, ?, ?)");
    $insert_stmt->execute([$video_id, $user_id, $comment_text]); // <-- Utilise $comment_text ici

    // 2. Incrémenter le compteur de commentaires dans la table 'videos'
    $update_stmt = $pdo->prepare("UPDATE videos SET comments_count = comments_count + 1 WHERE id = ?");
    $update_stmt->execute([$video_id]);

    // 3. Récupérer le nouveau nombre total de commentaires pour cette vidéo
    $get_comments_stmt = $pdo->prepare("SELECT comments_count FROM videos WHERE id = ?");
    $get_comments_stmt->execute([$video_id]);
    $current_comments_count = $get_comments_stmt->fetchColumn();

    echo json_encode([
        'success' => true,
        'message' => 'Comment added successfully',
        'new_comments_count' => (int)$current_comments_count // Retourne le nouveau total pour la mise à jour du frontend
    ]);

} catch (PDOException $e) { // Gestion spécifique des erreurs de base de données
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
} catch (Exception $e) { // Gestion des autres erreurs
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error: ' . $e->getMessage()]);
}
?>
