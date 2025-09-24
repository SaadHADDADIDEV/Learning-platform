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

try {
    // Requête pour récupérer toutes les vidéos avec les compteurs de vues, likes et commentaires
    $stmt = $pdo->prepare("
        SELECT
            v.id,
            v.sheikh_id,
            v.title,
            v.description,
            v.video_path,
            v.created_at,
            c.name AS category_name,
            COALESCE(vc.views_count, 0) AS views_count,
            COALESCE(lc.likes_count, 0) AS likes_count,
            COALESCE(cc.comments_count, 0) AS comments_count
        FROM
            videos v
        LEFT JOIN
            categories c ON v.category_id = c.id
        LEFT JOIN (
            SELECT video_id, COUNT(*) AS views_count
            FROM video_views
            GROUP BY video_id
        ) AS vc ON v.id = vc.video_id
        LEFT JOIN (
            SELECT video_id, COUNT(*) AS likes_count
            FROM video_likes
            GROUP BY video_id
        ) AS lc ON v.id = lc.video_id
        LEFT JOIN (
            SELECT video_id, COUNT(*) AS comments_count
            FROM video_comments
            GROUP BY video_id
        ) AS cc ON v.id = cc.video_id
        ORDER BY
            v.created_at DESC
    ");
    $stmt->execute();
    $videos = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'videos' => $videos
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error: ' . $e->getMessage()]);
}
?>
