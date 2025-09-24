<?php
header("Access-Control-Allow-Origin: http://localhost:5175");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json");
require_once 'db.php';

try {
    $sheikh_id = 24;
    $category_id = $_GET['category_id'] ?? null;
    $search = $_GET['search'] ?? null;
    $user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : null;

    $sql = "SELECT 
                v.*, 
                (SELECT COUNT(*) FROM video_likes WHERE video_id = v.id) AS likes_count,
                (SELECT COUNT(*) FROM video_views WHERE video_id = v.id) AS views_count,
                (SELECT COUNT(*) FROM video_comments WHERE video_id = v.id) AS comments_count,
                (SELECT username FROM users WHERE id = v.sheikh_id) AS sheikh_name";

    if ($user_id) {
        $sql .= ", EXISTS (
                    SELECT 1 FROM video_likes WHERE video_id = v.id AND user_id = ?
                 ) AS user_liked";
    }

    $sql .= " FROM videos v WHERE v.sheikh_id = ?";
    $params = [];

    if ($user_id) $params[] = $user_id;
    $params[] = $sheikh_id;

    if (!empty($category_id)) {
        $sql .= " AND v.category_id = ?";
        $params[] = $category_id;
    }

    if (!empty($search)) {
        $sql .= " AND (v.title LIKE ? OR v.description LIKE ?)";
        $params[] = "%$search%";
        $params[] = "%$search%";
    }

    $sql .= " ORDER BY v.created_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $videos = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($videos as &$video) {
        $video['likes_count'] = intval($video['likes_count']);
        $video['views_count'] = intval($video['views_count']);
        $video['comments_count'] = intval($video['comments_count']);
        $video['id'] = intval($video['id']); // 👈 très important
        $video['user_liked'] = $user_id && $video['user_liked'] ? '1' : '0';
    }

    echo json_encode([
        'success' => true,
        'videos' => $videos
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Erreur de récupération des vidéos',
        'details' => $e->getMessage()
    ]);
}
