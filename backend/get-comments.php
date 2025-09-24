<?php
// get-comments.php
// *** TRÈS IMPORTANT : Assurez-vous qu'il n'y a ABSOLUMENT AUCUN espace, retour à la ligne ou caractère avant cette balise <?php
// Utilisez un éditeur de texte qui peut afficher les caractères invisibles (ex: VS Code avec "Render Whitespace").

require_once 'db.php'; // Assurez-vous que ce fichier établit correctement la connexion $pdo

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Permet les requêtes depuis n'importe quelle origine
header('Access-Control-Allow-Methods: GET, OPTIONS'); // Autorise les méthodes GET et OPTIONS
header('Access-Control-Allow-Headers: Content-Type'); // Autorise l'en-tête Content-Type

// Gérer les requêtes OPTIONS (pré-vol CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    $video_id = $_GET['video_id'] ?? null;
    $limit = $_GET['limit'] ?? 20;
    $offset = $_GET['offset'] ?? 0;

    if (!$video_id) {
        echo json_encode(['success' => false, 'error' => 'Video ID required']);
        exit;
    }

    $stmt = $pdo->prepare("
        SELECT
            vc.id,
            vc.comment,
            vc.created_at,
            u.username,
            u.id as user_id
        FROM video_comments vc
        JOIN users u ON vc.user_id = u.id
        WHERE vc.video_id = :video_id
        ORDER BY vc.created_at DESC
        LIMIT :limit OFFSET :offset
    ");

    // Utilisation de bindParam avec PDO::PARAM_INT pour s'assurer que LIMIT et OFFSET sont des entiers
    $stmt->bindParam(':video_id', $video_id, PDO::PARAM_INT); // video_id est souvent un INT
    $stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindParam(':offset', $offset, PDO::PARAM_INT);

    $stmt->execute(); // Pas besoin de passer un tableau ici car bindParam a été utilisé
    $comments = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'comments' => $comments
    ]);

} catch (Exception $e) {
    // En cas d'erreur, renvoyer une réponse JSON d'erreur
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}