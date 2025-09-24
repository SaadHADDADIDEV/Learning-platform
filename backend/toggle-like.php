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
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    $video_id = intval($input['video_id'] ?? 0);
    $user_id = intval($input['user_id'] ?? 0);

    if (!$video_id || !$user_id) {
        echo json_encode(['success' => false, 'error' => 'Missing required parameters']);
        exit;
    }

    $pdo->beginTransaction();

    try {
        $check_stmt = $pdo->prepare("SELECT id FROM video_likes WHERE video_id = ? AND user_id = ? FOR UPDATE");
        $check_stmt->execute([$video_id, $user_id]);
        $existing_like = $check_stmt->fetch();

        if ($existing_like) {
            $delete_stmt = $pdo->prepare("DELETE FROM video_likes WHERE video_id = ? AND user_id = ?");
            $delete_stmt->execute([$video_id, $user_id]);
            $action = 'unliked';
        } else {
            $insert_stmt = $pdo->prepare("INSERT IGNORE INTO video_likes (video_id, user_id, created_at) VALUES (?, ?, NOW())");
            $insert_stmt->execute([$video_id, $user_id]);
            $action = 'liked';
        }

        $count_stmt = $pdo->prepare("SELECT COUNT(*) as total FROM video_likes WHERE video_id = ?");
        $count_stmt->execute([$video_id]);
        $total_likes = $count_stmt->fetch()['total'];

        $pdo->commit();

        echo json_encode([
            'success' => true,
            'action' => $action,
            'total_likes' => intval($total_likes),
            'video_id' => $video_id,
            'user_id' => $user_id
        ]);

    } catch (Exception $e) {
        $pdo->rollback();
        throw $e;
    }

} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
