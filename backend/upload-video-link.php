<?php
// Headers CORS - à placer en premier
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

// Gérer la requête OPTIONS (preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'error' => 'Only POST method allowed'
    ]);
    exit;
}

// Récupérer les données JSON
$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    echo json_encode([
        'success' => false,
        'error' => 'Invalid JSON data'
    ]);
    exit;
}

$sheikh_id = $input['sheikh_id'] ?? '';
$title = $input['title'] ?? '';
$description = $input['description'] ?? '';
$category_id = $input['category_id'] ?? '';
$youtube_link = $input['youtube_link'] ?? '';

if (empty($sheikh_id) || empty($title) || empty($category_id) || empty($youtube_link)) {
    echo json_encode([
        'success' => false,
        'error' => 'Required fields are missing (sheikh_id, title, category_id, youtube_link)'
    ]);
    exit;
}

if (!is_numeric($sheikh_id) || !is_numeric($category_id)) {
    echo json_encode([
        'success' => false,
        'error' => 'Sheikh ID and Category ID must be numeric'
    ]);
    exit;
}

if (!filter_var($youtube_link, FILTER_VALIDATE_URL)) {
    echo json_encode([
        'success' => false,
        'error' => 'Invalid YouTube link'
    ]);
    exit;
}

// Validation spécifique pour YouTube
if (!preg_match('/(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/', $youtube_link)) {
    echo json_encode([
        'success' => false,
        'error' => 'Invalid YouTube URL format'
    ]);
    exit;
}

$title = trim(htmlspecialchars($title, ENT_QUOTES, 'UTF-8'));
$description = trim(htmlspecialchars($description, ENT_QUOTES, 'UTF-8'));

// Vérifier si l'utilisateur existe
try {
    $stmt = $pdo->prepare("SELECT id FROM users WHERE id = ?");
    $stmt->execute([$sheikh_id]);
    if (!$stmt->fetch()) {
        echo json_encode([
            'success' => false,
            'error' => 'Sheikh ID does not exist'
        ]);
        exit;
    }
    
    // Vérifier la catégorie
    $stmt = $pdo->prepare("SELECT id FROM categories WHERE id = ?");
    $stmt->execute([$category_id]);
    if (!$stmt->fetch()) {
        echo json_encode([
            'success' => false,
            'error' => 'Category ID does not exist'
        ]);
        exit;
    }
    
    // Insérer le lien dans la base de données
    $stmt = $pdo->prepare("INSERT INTO videos (sheikh_id, title, description, video_path, category_id, created_at) VALUES (?, ?, ?, ?, ?, NOW())");
    $stmt->execute([$sheikh_id, $title, $description, $youtube_link, $category_id]);
    
    echo json_encode([
        'success' => true,
        'message' => 'YouTube link saved successfully',
        'video_id' => $pdo->lastInsertId()
    ]);
    
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Database error: ' . $e->getMessage()
    ]);
}
?>