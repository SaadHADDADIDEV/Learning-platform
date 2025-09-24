<?php
require_once 'db.php'; // Assurez-vous que ce fichier initialise $pdo

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Ou spécifiez votre domaine exact, ex: http://localhost:5175
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Gérer les requêtes OPTIONS (pré-vol CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// S'assurer que la requête est de type POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method Not Allowed']);
    exit;
}

// Récupérer les données JSON du corps de la requête
$input = json_decode(file_get_contents('php://input'), true);

$video_id = $input['video_id'] ?? null;

// Valider les paramètres requis
if (!$video_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Missing video_id parameter']);
    exit;
}

try {
    // Préparer et exécuter la requête de suppression
    $stmt = $pdo->prepare("DELETE FROM videos WHERE id = ?");
    $stmt->execute([$video_id]);

    // Vérifier si une ligne a été affectée (vidéo supprimée)
    if ($stmt->rowCount() > 0) {
        echo json_encode(['success' => true, 'message' => 'Video deleted successfully']);
    } else {
        // Si aucune ligne n'a été affectée, la vidéo n'a pas été trouvée
        http_response_code(404); // Not Found
        echo json_encode(['success' => false, 'error' => 'Video not found or already deleted']);
    }

} catch (PDOException $e) {
    // Gérer les erreurs de base de données
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
} catch (Exception $e) {
    // Gérer d'autres erreurs inattendues
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Server error: ' . $e->getMessage()]);
}
?>
