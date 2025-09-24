<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

include 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $categoryId = $input['categoryId'];
    
    try {
        // Vérifier s'il y a des vidéos dans cette catégorie
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM videos WHERE category_id = ?");
        $stmt->execute([$categoryId]);
        $videoCount = $stmt->fetchColumn();
        
        if ($videoCount > 0) {
            echo json_encode([
                'success' => false,
                'error' => 'Cannot delete category with videos. Please delete videos first.'
            ]);
            return;
        }
        
        $stmt = $pdo->prepare("DELETE FROM categories WHERE id = ?");
        $stmt->execute([$categoryId]);
        
        echo json_encode(['success' => true]);
    } catch (PDOException $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Database error: ' . $e->getMessage()
        ]);
    }
}
?>