<?php
require_once 'db.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

$video_id = $input['video_id'] ?? null;
$user_id = $input['user_id'] ?? null;

if (!$video_id || !$user_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Missing required parameters (video_id or user_id)']);
    exit;
}

try {
    // Commencer une transaction pour éviter les problèmes de concurrence
    $pdo->beginTransaction();
    
    // 1. Vérifier si l'utilisateur a déjà vu cette vidéo
    $check_stmt = $pdo->prepare("SELECT id FROM video_views WHERE video_id = ? AND user_id = ?");
    $check_stmt->execute([$video_id, $user_id]);
    $existing_view = $check_stmt->fetch();
    
    $view_added = false;
    
    if (!$existing_view) {
        // 2. Si c'est une nouvelle vue pour cet utilisateur, l'enregistrer
        $insert_stmt = $pdo->prepare("INSERT INTO video_views (video_id, user_id, created_at) VALUES (?, ?, NOW())");
        $insert_stmt->execute([$video_id, $user_id]);
        
        // 3. Incrémenter le compteur de vues dans la table 'videos'
        $update_stmt = $pdo->prepare("UPDATE videos SET views_count = views_count + 1 WHERE id = ?");
        $update_stmt->execute([$video_id]);
        
        $view_added = true;
    }
    
    // 4. Récupérer le nombre total de vues pour cette vidéo
    $get_views_stmt = $pdo->prepare("SELECT views_count FROM videos WHERE id = ?");
    $get_views_stmt->execute([$video_id]);
    $current_views_count = $get_views_stmt->fetchColumn();
    
    if ($current_views_count === false) {
        throw new Exception("Video not found");
    }
    
    // Valider la transaction
    $pdo->commit();
    
    echo json_encode([
        'success' => true,
        'message' => $view_added ? 'New view recorded' : 'View already exists',
        'new_views_count' => (int)$current_views_count,
        'view_added' => $view_added
    ]);
    
} catch (PDOException $e) {
    $pdo->rollBack();
    error_log("Database error in add-view.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error occurred']);
} catch (Exception $e) {
    $pdo->rollBack();
    error_log("Server error in add-view.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error occurred']);
}
?>